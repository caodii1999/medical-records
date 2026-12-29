<?php

// app/Services/Visits/VisitService.php

namespace App\Services\Visits;

use App\Exceptions\BusinessException;
use App\Models\Appointment;
use App\Models\PriorityType;
use App\Models\Staff;
use App\Models\Visit;
use App\Models\VisitStatus;
use App\Services\Admin\AccessLogService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class VisitService
{
    /** Quan hệ cần cho VisitResource */
    private const RELATIONS = ['patient', 'doctor', 'specialty', 'status', 'priorityType'];

    public function __construct(private readonly AccessLogService $accessLogs) {}

    /**
     * Lượt khám hôm nay theo thứ tự hàng đợi: đang khám, chờ khám, chờ thanh toán, hoàn tất, hủy;
     * trong mỗi nhóm đối tượng ưu tiên trước, rồi theo số thứ tự (giống sp_call_next_patient).
     *
     * @return Collection<int, Visit>
     */
    public function today(?int $doctorId = null): Collection
    {
        return Visit::query()
            ->select('visits.*')
            ->join('visit_statuses', 'visit_statuses.id', '=', 'visits.visit_status_id')
            ->with(self::RELATIONS)
            ->where('visit_date', today()->toDateString())
            ->when($doctorId, fn ($q, $v) => $q->where('doctor_id', $v))
            ->orderByRaw("visit_statuses.code <> 'in_progress'")
            ->orderBy('visit_statuses.sort_order')
            ->orderByRaw('visits.priority_type_id IS NULL')
            ->orderBy('queue_number')
            ->orderBy('visits.id')
            ->get();
    }

    /**
     * Hàng đợi khám hôm nay của bác sĩ đang đăng nhập.
     *
     * @return array{current: ?Visit, waiting: Collection<int, Visit>}
     */
    public function doctorQueue(): array
    {
        $visits = $this->today($this->currentDoctorId());

        return [
            'current' => $visits->firstWhere('status.code', 'in_progress'),
            'waiting' => $visits->where('status.code', 'waiting')->values(),
        ];
    }

    public function callNext(): Visit
    {
        return $this->find(DB::selectOne('CALL sp_call_next_patient(?)', [$this->currentDoctorId()])->visit_id);
    }

    /**
     * @param  array{patient_id: int, doctor_id: int, priority_type?: ?string, reason?: ?string}  $data
     */
    public function create(array $data): Visit
    {
        return $this->callCreate($data['patient_id'], $data['doctor_id'], $data['priority_type'] ?? null, null, $data['reason'] ?? null);
    }

    /** Bệnh nhân có lịch hẹn hôm nay đã đến: tạo lượt khám, lịch hẹn chuyển sang "Đã check-in". */
    public function checkIn(Appointment $appointment, ?string $priorityType): Visit
    {
        return $this->callCreate($appointment->patient_id, $appointment->doctor_id, $priorityType, $appointment->id, $appointment->reason);
    }

    /** Chỉ hủy được khi còn chờ khám. */
    public function cancel(Visit $visit): Visit
    {
        $statusIds = VisitStatus::query()->pluck('id', 'code');

        // Điều kiện trạng thái nằm trong câu UPDATE: bác sĩ vừa gọi bệnh nhân này thì không hủy được nữa.
        $cancelled = Visit::query()
            ->whereKey($visit->id)
            ->where('visit_status_id', $statusIds['waiting'])
            ->update(['visit_status_id' => $statusIds['cancelled']]);
        if ($cancelled === 0) {
            throw new BusinessException('VISIT_NOT_WAITING', 'Chỉ hủy được lượt khám đang chờ khám.');
        }
        $this->accessLogs->record('visit.cancel', 'visits', $visit->id);

        return $this->find($visit->id);
    }

    private function callCreate(int $patientId, int $doctorId, ?string $priorityType, ?int $appointmentId, ?string $reason): Visit
    {
        $priorityTypeId = $priorityType ? PriorityType::query()->where('code', $priorityType)->valueOrFail('id') : null;

        return $this->find(DB::selectOne('CALL sp_create_visit(?, ?, ?, ?, ?, ?)', [
            $patientId, $doctorId, $priorityTypeId, $appointmentId, $reason, Auth::id(),
        ])->visit_id);
    }

    private function find(int $id): Visit
    {
        return Visit::query()->with(self::RELATIONS)->findOrFail($id);
    }

    private function currentDoctorId(): int
    {
        return Staff::query()->where('account_id', Auth::id())->valueOrFail('id');
    }
}
