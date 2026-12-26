<?php

// app/Models/Specialty.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Chuyên khoa (bảng `specialties`). */
class Specialty extends Model
{
    protected $table = 'specialties';

    protected $fillable = ['code', 'name', 'description', 'is_active', 'sort_order'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
