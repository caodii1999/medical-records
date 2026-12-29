<?php

// app/Models/Visit.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/** Lượt khám (bảng `visits`). Thêm mới qua `sp_create_visit`, không dùng create(). */
class Visit extends Model
{
    protected $table = 'visits';

    protected function casts(): array
    {
        return ['called_at' => 'datetime'];
    }

    public function patient(): BelongsTo
    {
        // Hồ sơ đã xóa vẫn phải hiện tên trong lượt khám cũ
        return $this->belongsTo(Patient::class)->withTrashed();
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'doctor_id')->withTrashed();
    }

    public function specialty(): BelongsTo
    {
        return $this->belongsTo(Specialty::class);
    }

    public function status(): BelongsTo
    {
        return $this->belongsTo(VisitStatus::class, 'visit_status_id');
    }

    public function priorityType(): BelongsTo
    {
        return $this->belongsTo(PriorityType::class);
    }

    public function vitalSigns(): HasMany
    {
        return $this->hasMany(VitalSign::class);
    }

    public function medicalRecord(): HasOne
    {
        return $this->hasOne(MedicalRecord::class);
    }
}
