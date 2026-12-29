<?php

// app/Models/Icd10Code.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Mã bệnh ICD-10 (bảng `icd10_codes`). */
class Icd10Code extends Model
{
    protected $table = 'icd10_codes';
}
