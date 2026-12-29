<?php

// app/Http/Requests/Visits/ListTodayVisitsRequest.php

namespace App\Http\Requests\Visits;

use Illuminate\Foundation\Http\FormRequest;

class ListTodayVisitsRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'doctor_id' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
