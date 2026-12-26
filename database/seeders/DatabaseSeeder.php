<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Dữ liệu mẫu nghiệp vụ được thêm ở task NT-08.
        $this->call(TestAccountSeeder::class);
    }
}
