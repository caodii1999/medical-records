<?php

// app/Models/RecordAddendum.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Bổ sung bệnh án sau khi khóa (bảng `record_addenda`): chỉ thêm, không sửa. */
class RecordAddendum extends Model
{
    protected $table = 'record_addenda';

    protected $fillable = ['medical_record_id', 'content', 'created_by'];

    public function author(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'created_by')->withTrashed();
    }
}
