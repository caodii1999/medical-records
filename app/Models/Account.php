<?php

// app/Models/Account.php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Tài khoản đăng nhập (bảng `accounts`), dùng chung cho mọi người đăng nhập.
 * Model chỉ khai báo bảng, quan hệ, casts; nghiệp vụ nằm ở Service.
 */
class Account extends Authenticatable
{
    use HasApiTokens, SoftDeletes;

    protected $table = 'accounts';

    protected $fillable = ['email', 'password', 'is_active', 'last_login_at'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'is_active' => 'boolean',
            'last_login_at' => 'datetime',
        ];
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'account_roles');
    }

    public function staff(): HasOne
    {
        return $this->hasOne(Staff::class);
    }
}
