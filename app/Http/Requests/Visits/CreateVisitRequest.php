<?php

// app/Http/Requests/Visits/CreateVisitRequest.php

namespace App\Http\Requests\Visits;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateVisitRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            // Bệnh nhân, bác sĩ có hợp lệ không do sp_create_visit kiểm tra
            'patient_id' => ['required', 'integer', 'min:1'],
            'doctor_id' => ['required', 'integer', 'min:1'],
            'priority_type' => ['nullable', 'string', Rule::exists('priority_types', 'code')],
            'reason' => ['nullable', 'string', 'max:255'],
        ];
    }
}
