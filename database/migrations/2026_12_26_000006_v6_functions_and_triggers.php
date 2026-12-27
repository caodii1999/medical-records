<?php

use App\Support\SqlFileRunner;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    // Không có down(): dựng lại bằng php artisan migrate:fresh.
    public function up(): void
    {
        SqlFileRunner::run('V6__functions_and_triggers.sql');
    }
};
