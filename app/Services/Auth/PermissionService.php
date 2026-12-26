<?php

// app/Services/Auth/PermissionService.php

namespace App\Services\Auth;

use App\Models\Account;
use App\Models\Permission;

/** Kiểm tra quyền theo mã quyền (permissions.code), không theo tên vai trò. */
class PermissionService
{
    /**
     * Mã quyền của tài khoản, gộp từ mọi vai trò.
     *
     * @return list<string>
     */
    public function codesFor(Account $account): array
    {
        return Permission::query()
            ->whereRelation('roles.accounts', 'accounts.id', $account->id)
            ->orderBy('sort_order')
            ->pluck('code')
            ->all();
    }
}
