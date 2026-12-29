<?php

// app/Models/Specialty.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Chuyên khoa (bảng `specialties`). */
class Specialty extends Model
{
    protected $table = 'specialties';

    protected $fillable = ['code', 'name', 'description', 'is_active', 'sort_order'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function staff(): HasMany
    {
        return $this->hasMany(Staff::class);
    }
}
