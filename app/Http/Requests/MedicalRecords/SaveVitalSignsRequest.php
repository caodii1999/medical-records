<?php

// app/Http/Requests/MedicalRecords/SaveVitalSignsRequest.php

namespace App\Http\Requests\MedicalRecords;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveVitalSignsRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'vital_signs' => ['present', 'array'],
            'vital_signs.*.type' => ['required', 'string', 'distinct', Rule::exists('vital_sign_types', 'code')],
            'vital_signs.*.value' => ['required', 'numeric', 'gt:0', 'max:500'],
        ];
    }
}
