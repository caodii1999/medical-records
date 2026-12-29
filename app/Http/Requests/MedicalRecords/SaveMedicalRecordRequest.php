<?php

// app/Http/Requests/MedicalRecords/SaveMedicalRecordRequest.php

namespace App\Http\Requests\MedicalRecords;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveMedicalRecordRequest extends FormRequest
{
    /**
     * Cho lưu dở: chỉ khi khóa bệnh án mới bắt buộc có chẩn đoán (sp_lock_medical_record).
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'symptoms' => ['nullable', 'string', 'max:5000'],
            'examination' => ['nullable', 'string', 'max:5000'],
            'treatment_plan' => ['nullable', 'string', 'max:5000'],
            'diagnoses' => ['present', 'array', 'max:10'],
            'diagnoses.*.code' => ['required', 'string', 'distinct', Rule::exists('icd10_codes', 'code')],
            'diagnoses.*.note' => ['nullable', 'string', 'max:255'],
        ];
    }
}
