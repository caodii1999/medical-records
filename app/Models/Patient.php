<?php

// app/Models/Patient.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Bệnh nhân (bảng `patients`). */
class Patient extends Model
{
    use SoftDeletes;

    protected $table = 'patients';

    protected $fillable = [
        'patient_code', 'full_name', 'date_of_birth', 'gender', 'citizen_id', 'phone', 'address', 'created_by',
    ];

    protected function casts(): array
    {
        return ['date_of_birth' => 'date'];
    }
}
