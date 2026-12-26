<?php

// app/Models/AccessLog.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Nhật ký truy cập (bảng `access_logs`): chỉ ghi thêm, không có `updated_at`. */
class AccessLog extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'access_logs';

    protected $fillable = ['account_id', 'action', 'entity_type', 'entity_id', 'detail', 'ip_address'];

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }
}
