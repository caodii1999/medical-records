<?php

// app/Models/Staff.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Nhân viên (bảng `staff`). Bác sĩ có `specialty_id`. */
class Staff extends Model
{
    use SoftDeletes;

    protected $table = 'staff';

    protected $fillable = ['account_id', 'full_name', 'phone', 'specialty_id', 'is_active', 'created_by'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    public function specialty(): BelongsTo
    {
        return $this->belongsTo(Specialty::class);
    }
}
