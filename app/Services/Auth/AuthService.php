<?php

// app/Services/Auth/AuthService.php

namespace App\Services\Auth;

use App\Exceptions\BusinessException;
use App\Exceptions\CodedValidationException;
use App\Models\Account;
use App\Services\Admin\AccessLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

/**
 * Đăng nhập kiểu SPA của Sanctum: xác thực bằng session cookie (guard `web`).
 */
class AuthService
{
    public function __construct(private readonly AccessLogService $accessLogs) {}

    public function login(Request $request, string $email, string $password): Account
    {
        $account = Account::query()->where('email', $email)->first();

        if ($account === null || ! Hash::check($password, $account->password)) {
            $this->accessLogs->record('auth.login_failed', 'accounts', $account?->id, ['email' => $email], $account?->id);

            // Thông báo chung, không nói rõ sai email hay sai mật khẩu
            throw CodedValidationException::make('INVALID_CREDENTIALS', [
                'email' => 'Email hoặc mật khẩu không đúng.',
            ]);
        }

        if (! $account->is_active) {
            throw new BusinessException('ACCOUNT_DISABLED', 'Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên.', 403);
        }

        Auth::guard('web')->login($account);
        $request->session()->regenerate();

        $account->forceFill(['last_login_at' => now()])->save();
        $this->accessLogs->record('auth.login', 'accounts', $account->id);

        return $this->profile($account);
    }

    public function logout(Request $request): void
    {
        $this->accessLogs->record('auth.logout', 'accounts', Auth::id());

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }

    /** Nạp vai trò và hồ sơ nhân viên để trả cho frontend. */
    public function profile(Account $account): Account
    {
        return $account->load(['roles', 'staff']);
    }
}
