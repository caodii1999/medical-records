<?php

// app/Services/Admin/AccessLogService.php

namespace App\Services\Admin;

use App\Models\AccessLog;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

/**
 * Ghi nhật ký đăng nhập và thao tác người dùng vào `access_logs` (quy tắc do backend giữ).
 * Nhật ký thay đổi dữ liệu y tế do trigger trong DB ghi, không ghi trùng ở đây.
 */
class AccessLogService
{
    /**
     * @param  array<string, mixed>|string|null  $detail
     */
    public function record(
        string $action,
        ?string $entityType = null,
        ?int $entityId = null,
        array|string|null $detail = null,
        ?int $accountId = null,
    ): AccessLog {
        return AccessLog::query()->create([
            'account_id' => $accountId ?? Auth::id(),
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'detail' => is_array($detail) ? json_encode($detail, JSON_UNESCAPED_UNICODE) : $detail,
            'ip_address' => Request::ip(),
        ]);
    }

    /**
     * Danh sách nhật ký, mới nhất trước.
     *
     * @param  array{action?: ?string, account_id?: ?int, from?: ?string, to?: ?string}  $filters
     */
    public function list(array $filters, int $perPage): LengthAwarePaginator
    {
        return AccessLog::query()
            ->with('account:id,email')
            ->when($filters['action'] ?? null, fn ($q, $v) => $q->where('action', $v))
            ->when($filters['account_id'] ?? null, fn ($q, $v) => $q->where('account_id', $v))
            ->when($filters['from'] ?? null, fn ($q, $v) => $q->where('created_at', '>=', $v.' 00:00:00'))
            ->when($filters['to'] ?? null, fn ($q, $v) => $q->where('created_at', '<=', $v.' 23:59:59'))
            ->orderByDesc('id')
            ->paginate($perPage);
    }
}
