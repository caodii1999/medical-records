<?php

// app/Http/Requests/MedicalRecords/SearchIcd10CodesRequest.php

namespace App\Http\Requests\MedicalRecords;

use Illuminate\Foundation\Http\FormRequest;

class SearchIcd10CodesRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'keyword' => ['nullable', 'string', 'max:100'],
        ];
    }
}
