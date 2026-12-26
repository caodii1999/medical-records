<?php

// app/Models/Permission.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** Quyền (bảng danh mục `permissions`), mã dạng `<đối tượng>.<hành động>`. */
class Permission extends Model
{
    protected $table = 'permissions';

    protected $fillable = ['code', 'name', 'description', 'sort_order'];

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_permissions');
    }
}
