<?php

// app/Models/Role.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** Vai trò (bảng danh mục `roles`). Điều kiện viết theo `code`. */
class Role extends Model
{
    protected $table = 'roles';

    protected $fillable = ['code', 'name', 'description', 'sort_order'];

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'role_permissions');
    }

    public function accounts(): BelongsToMany
    {
        return $this->belongsToMany(Account::class, 'account_roles');
    }
}
