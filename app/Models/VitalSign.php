<?php

// app/Models/VitalSign.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Sinh hiệu (bảng `vital_signs`), mỗi dòng một chỉ số. */
class VitalSign extends Model
{
    protected $table = 'vital_signs';

    protected $fillable = [
        'patient_id', 'visit_id', 'vital_sign_type_id', 'vital_sign_source_id', 'value', 'measured_at', 'created_by',
    ];

    protected function casts(): array
    {
        return ['value' => 'float'];
    }
}
