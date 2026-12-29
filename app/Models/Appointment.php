<?php

// app/Models/Appointment.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Lịch hẹn (bảng `appointments`). */
class Appointment extends Model
{
    protected $table = 'appointments';

    protected $fillable = [
        'patient_id', 'doctor_id', 'appointment_status_id', 'scheduled_at', 'is_follow_up', 'reason', 'created_by',
    ];

    protected function casts(): array
    {
        return ['scheduled_at' => 'datetime', 'is_follow_up' => 'boolean'];
    }
}
