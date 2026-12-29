<?php

// app/Http/Requests/Visits/CheckInRequest.php

namespace App\Http\Requests\Visits;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckInRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'priority_type' => ['nullable', 'string', Rule::exists('priority_types', 'code')],
        ];
    }
}
