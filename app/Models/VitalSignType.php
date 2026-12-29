<?php

// app/Models/VitalSignType.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Loại sinh hiệu (bảng danh mục `vital_sign_types`), có đơn vị đo. */
class VitalSignType extends Model
{
    protected $table = 'vital_sign_types';
}
