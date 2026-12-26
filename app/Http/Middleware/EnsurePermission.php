<?php

// app/Http/Middleware/EnsurePermission.php

namespace App\Http\Middleware;

use App\Models\Account;
use App\Services\Auth\PermissionService;
use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Dùng trong route: ->middleware('permission:visit.manage').
 * Nhiều mã cách nhau bằng "|" nghĩa là chỉ cần có một trong các quyền.
 */
class EnsurePermission
{
    public function __construct(private readonly PermissionService $permissions) {}

    public function handle(Request $request, Closure $next, string $permissions): Response
    {
        $account = $request->user();
        if (! $account instanceof Account) {
            throw new AuthenticationException;
        }

        if (array_intersect(explode('|', $permissions), $this->permissions->codesFor($account)) === []) {
            throw new AuthorizationException;
        }

        return $next($request);
    }
}
