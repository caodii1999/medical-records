<?php

// app/Models/VisitStatus.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Trạng thái lượt khám (bảng danh mục `visit_statuses`). Điều kiện viết theo `code`. */
class VisitStatus extends Model
{
    protected $table = 'visit_statuses';
}
