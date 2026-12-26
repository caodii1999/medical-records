<?php

// database/seeders/TestAccountSeeder.php

namespace Database\Seeders;

use App\Services\Admin\StaffService;
use Illuminate\Database\Seeder;

/** Tài khoản thử cho máy dev, CI và Playwright. Dữ liệu giả, dùng chung một mật khẩu. */
class TestAccountSeeder extends Seeder
{
    public function run(StaffService $staff): void
    {
        $accounts = [
            ['letan1@phongkham.test', 'Lễ Tân Một', 'receptionist', null],
            ['letan2@phongkham.test', 'Lễ Tân Hai', 'receptionist', null],
            ['bacsi1@phongkham.test', 'Bác Sĩ Một', 'doctor', 'internal_medicine'],
            ['admin@phongkham.test', 'Quản Trị Viên', 'admin', null],
        ];

        foreach ($accounts as [$email, $fullName, $role, $specialty]) {
            $staff->create([
                'email' => $email,
                'password' => env('SEED_DEFAULT_PASSWORD', 'Test@12345'),
                'full_name' => $fullName,
                'role' => $role,
                'specialty' => $specialty,
            ]);
        }
    }
}
