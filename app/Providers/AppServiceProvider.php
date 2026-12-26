<?php

namespace App\Providers;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Trả thẳng object, không bọc trong `data`; danh sách phân trang vẫn có `data` và `meta`.
        JsonResource::withoutWrapping();

        // Khóa tài khoản thì phiên đang mở của người đó hết hiệu lực ngay (401).
        Auth::getProvider()->withQuery(fn ($query) => $query->where('is_active', true));
    }
}
