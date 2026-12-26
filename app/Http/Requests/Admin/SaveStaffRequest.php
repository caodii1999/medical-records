<?php

// app/Http/Requests/Admin/SaveStaffRequest.php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Dùng cho cả thêm (POST) và sửa (PUT) nhân viên. */
class SaveStaffRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $staff = $this->route('staff');

        return [
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['required', 'string', 'email', 'max:191', Rule::unique('accounts', 'email')->ignore($staff?->account_id)],
            // Khi sửa, để trống nghĩa là giữ mật khẩu cũ. BCrypt chỉ dùng 72 byte đầu.
            'password' => [$staff ? 'nullable' : 'required', 'string', 'min:8', 'max:72'],
            'role' => ['required', 'string', Rule::exists('roles', 'code')],
            'specialty' => ['nullable', 'required_if:role,doctor', 'prohibited_unless:role,doctor', 'string', Rule::exists('specialties', 'code')],
            'is_active' => [$staff ? 'required' : 'prohibited', 'boolean'],
        ];
    }
}
