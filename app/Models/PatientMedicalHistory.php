<?php

// app/Models/PatientMedicalHistory.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Tiền sử bệnh (bảng `patient_medical_histories`). */
class PatientMedicalHistory extends Model
{
    use SoftDeletes;

    protected $table = 'patient_medical_histories';

    protected $fillable = ['patient_id', 'condition_name', 'note', 'created_by'];
}
