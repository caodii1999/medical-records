<?php

// app/Http/Resources/MedicalRecords/ExamResource.php

namespace App\Http\Resources\MedicalRecords;

use App\Http\Resources\Visits\VisitResource;
use App\Models\VitalSignType;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Toàn bộ dữ liệu của màn hình khám bệnh, dựng từ một lượt khám. */
class ExamResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $values = $this->vitalSigns->pluck('value', 'vital_sign_type_id');

        return [
            'visit' => new VisitResource($this->resource),
            'medical_histories' => $this->patient->medicalHistories->map->only(['condition_name', 'note']),
            'allergies' => $this->patient->allergies->map(fn ($allergy) => [
                'name' => $allergy->drug?->name ?? $allergy->active_ingredient,
                'reaction' => $allergy->reaction,
            ]),
            // Đủ mọi loại trong danh mục để giao diện sinh ô nhập; chưa đo thì value là null
            'vital_signs' => VitalSignType::query()->orderBy('sort_order')->get()->map(fn ($type) => [
                'type' => $type->code,
                'name' => $type->name,
                'unit' => $type->unit,
                'value' => $values[$type->id] ?? null,
            ]),
            'medical_record' => $this->medicalRecord ? new MedicalRecordResource($this->medicalRecord) : null,
        ];
    }
}
