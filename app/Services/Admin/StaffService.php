<?php

// app/Services/Admin/StaffService.php

namespace App\Services\Admin;

use App\Exceptions\BusinessException;
use App\Models\Account;
use App\Models\Role;
use App\Models\Specialty;
use App\Models\Staff;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class StaffService
{
    /** Quan hệ cần cho StaffResource */
    private const RELATIONS = ['account.roles', 'specialty'];

    public function __construct(private readonly AccessLogService $accessLogs) {}

    /**
     * Danh sách nhân viên, tìm theo họ tên / số điện thoại / email, lọc theo mã vai trò, mã chuyên khoa.
     *
     * @param  array{keyword?: ?string, role?: ?string, specialty?: ?string}  $filters
     */
    public function list(array $filters, int $perPage): LengthAwarePaginator
    {
        return Staff::query()
            ->with(self::RELATIONS)
            ->when($filters['keyword'] ?? null, fn ($q, $v) => $q->where(fn ($q) => $q
                ->whereLike('full_name', "%{$v}%")
                ->orWhereLike('phone', "%{$v}%")
                ->orWhereHas('account', fn ($a) => $a->whereLike('email', "%{$v}%"))))
            ->when($filters['role'] ?? null, fn ($q, $v) => $q->whereRelation('account.roles', 'code', $v))
            ->when($filters['specialty'] ?? null, fn ($q, $v) => $q->whereRelation('specialty', 'code', $v))
            ->orderBy('full_name')
            ->orderBy('id')
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $data  dữ liệu đã kiểm tra bởi SaveStaffRequest
     */
    public function create(array $data): Staff
    {
        return DB::transaction(function () use ($data) {
            $account = Account::query()->create(['email' => $data['email'], 'password' => $data['password']]);
            $account->roles()->attach($this->roleId($data['role']));

            $staff = Staff::query()->create([
                'account_id' => $account->id,
                'full_name' => $data['full_name'],
                'phone' => $data['phone'] ?? null,
                'specialty_id' => $this->specialtyId($data),
                'created_by' => Auth::id(),
            ]);
            $this->accessLogs->record('staff.create', 'staff', $staff->id);

            return $staff->refresh()->load(self::RELATIONS);
        });
    }

    /**
     * @param  array<string, mixed>  $data  dữ liệu đã kiểm tra bởi SaveStaffRequest
     */
    public function update(Staff $staff, array $data): Staff
    {
        $account = $staff->account;

        // Tránh trường hợp quản trị viên duy nhất tự khóa mình, không còn ai mở lại được.
        if ($account->id === Auth::id()
            && (! $data['is_active'] || $account->roles->doesntContain('code', $data['role']))) {
            throw new BusinessException('CANNOT_LOCK_SELF', 'Bạn không thể tự khóa tài khoản hoặc tự đổi vai trò của mình.');
        }

        return DB::transaction(function () use ($staff, $account, $data) {
            $account->fill(['email' => $data['email'], 'is_active' => $data['is_active']]);
            if (filled($data['password'] ?? null)) {
                $account->password = $data['password'];
            }
            $account->save();
            $account->roles()->sync([$this->roleId($data['role'])]);

            $staff->update([
                'full_name' => $data['full_name'],
                'phone' => $data['phone'] ?? null,
                'specialty_id' => $this->specialtyId($data),
                'is_active' => $data['is_active'],
            ]);
            $this->accessLogs->record('staff.update', 'staff', $staff->id);

            return $staff->load(self::RELATIONS);
        });
    }

    private function roleId(string $code): int
    {
        return Role::query()->where('code', $code)->valueOrFail('id');
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function specialtyId(array $data): ?int
    {
        return isset($data['specialty'])
            ? Specialty::query()->where('code', $data['specialty'])->valueOrFail('id')
            : null;
    }
}
