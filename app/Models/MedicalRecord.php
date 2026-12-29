<?php

// app/Models/MedicalRecord.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Bệnh án (bảng `medical_records`). Khóa qua `sp_lock_medical_record`; đã khóa thì trigger chặn sửa. */
class MedicalRecord extends Model
{
    protected $table = 'medical_records';

    protected $fillable = ['visit_id', 'symptoms', 'examination', 'treatment_plan', 'created_by'];

    protected function casts(): array
    {
        return ['is_locked' => 'boolean', 'locked_at' => 'datetime'];
    }

    /** Chẩn đoán chính đứng đầu. */
    public function diagnoses(): BelongsToMany
    {
        return $this->belongsToMany(Icd10Code::class, 'record_diagnoses')
            ->withPivot(['is_primary', 'note'])
            ->orderByPivot('is_primary', 'desc')
            ->orderByPivot('id');
    }

    public function addenda(): HasMany
    {
        return $this->hasMany(RecordAddendum::class)->orderBy('id');
    }
}
