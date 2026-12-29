<?php

// app/Services/MedicalRecords/ExamService.php

namespace App\Services\MedicalRecords;

use App\Exceptions\BusinessException;
use App\Models\Icd10Code;
use App\Models\MedicalRecord;
use App\Models\RecordAddendum;
use App\Models\Visit;
use App\Models\VitalSign;
use App\Models\VitalSignType;
use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/** Khám bệnh: mọi thao tác ghi chỉ dành cho bác sĩ phụ trách lượt khám, đều trả lại toàn bộ dữ liệu màn hình khám. */
class ExamService
{
    /** Quan hệ cần cho ExamResource */
    private const RELATIONS = [
        'patient.medicalHistories', 'patient.allergies.drug', 'doctor', 'specialty', 'status', 'priorityType',
        'vitalSigns', 'medicalRecord.diagnoses', 'medicalRecord.addenda.author.staff',
    ];

    public function show(Visit $visit): Visit
    {
        return Visit::query()->with(self::RELATIONS)->findOrFail($visit->id);
    }

    /**
     * Thay toàn bộ sinh hiệu của lượt khám; chỉ số không gửi lên coi như chưa đo.
     *
     * @param  list<array{type: string, value: float}>  $vitalSigns
     */
    public function saveVitalSigns(Visit $visit, array $vitalSigns): Visit
    {
        return $this->write($visit, function (Visit $visit) use ($vitalSigns) {
            $this->assertInProgress($visit);

            $typeIds = VitalSignType::query()->pluck('id', 'code');
            $clinicId = DB::table('vital_sign_sources')->where('code', 'clinic')->value('id');
            $visit->vitalSigns()->whereNotIn('vital_sign_type_id', $typeIds->only(array_column($vitalSigns, 'type')))->delete();
            foreach ($vitalSigns as ['type' => $type, 'value' => $value]) {
                VitalSign::query()->updateOrCreate(
                    ['visit_id' => $visit->id, 'vital_sign_type_id' => $typeIds[$type]],
                    ['patient_id' => $visit->patient_id, 'vital_sign_source_id' => $clinicId, 'value' => $value, 'measured_at' => now(), 'created_by' => Auth::id()],
                );
            }
        });
    }

    /**
     * Lưu bệnh án và chẩn đoán; chẩn đoán đầu danh sách là chẩn đoán chính.
     *
     * @param  array{symptoms?: ?string, examination?: ?string, treatment_plan?: ?string, diagnoses: list<array{code: string, note?: ?string}>}  $data
     */
    public function saveRecord(Visit $visit, array $data): Visit
    {
        return $this->write($visit, function (Visit $visit) use ($data) {
            // Bệnh án đã có thì không cần xét trạng thái: chưa khóa nghĩa là đang khám, đã khóa thì trigger chặn.
            $record = $visit->medicalRecord;
            if ($record === null) {
                $this->assertInProgress($visit);
                $record = new MedicalRecord(['visit_id' => $visit->id, 'created_by' => Auth::id()]);
            }
            $record->fill([
                'symptoms' => $data['symptoms'] ?? null,
                'examination' => $data['examination'] ?? null,
                'treatment_plan' => $data['treatment_plan'] ?? null,
            ])->save();

            $icd10Ids = Icd10Code::query()->whereIn('code', array_column($data['diagnoses'], 'code'))->pluck('id', 'code');
            $diagnoses = [];
            foreach ($data['diagnoses'] as $i => $diagnosis) {
                $diagnoses[$icd10Ids[$diagnosis['code']]] = ['is_primary' => $i === 0, 'note' => $diagnosis['note'] ?? null];
            }
            $record->diagnoses()->sync($diagnoses);
        });
    }

    /** Khóa bệnh án; trigger chuyển lượt khám sang "Chờ thanh toán". */
    public function lock(Visit $visit): Visit
    {
        $this->assertOwnVisit($visit);
        DB::statement('CALL sp_lock_medical_record(?, ?)', [$visit->medicalRecord?->id, Auth::id()]);

        return $this->show($visit);
    }

    public function addAddendum(Visit $visit, string $content): Visit
    {
        $this->assertOwnVisit($visit);
        if (! $visit->medicalRecord?->is_locked) {
            throw new BusinessException('RECORD_NOT_LOCKED', 'Bệnh án chưa khóa, hãy sửa trực tiếp.');
        }
        RecordAddendum::query()->create([
            'medical_record_id' => $visit->medicalRecord->id, 'content' => $content, 'created_by' => Auth::id(),
        ]);

        return $this->show($visit);
    }

    /** Khóa dòng lượt khám trong lúc ghi: bấm Lưu hai lần liên tiếp không tạo hai bệnh án hay hai bộ sinh hiệu. */
    private function write(Visit $visit, Closure $callback): Visit
    {
        $this->assertOwnVisit($visit);
        DB::transaction(fn () => $callback(Visit::query()->lockForUpdate()->findOrFail($visit->id)));

        return $this->show($visit);
    }

    private function assertOwnVisit(Visit $visit): void
    {
        if ($visit->doctor->account_id !== Auth::id()) {
            throw new AuthorizationException;
        }
    }

    private function assertInProgress(Visit $visit): void
    {
        if ($visit->status->code !== 'in_progress') {
            throw new BusinessException('VISIT_NOT_IN_PROGRESS', 'Chỉ ghi được khi đang khám bệnh nhân này.');
        }
    }
}
