<?php

// app/Http/Resources/Auth/AuthUserResource.php

namespace App\Http\Resources\Auth;

use App\Http\Resources\Common\CatalogResource;
use App\Services\Auth\PermissionService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Người đang đăng nhập, khớp kiểu AuthUser của frontend (frontend/src/types/auth.ts). */
class AuthUserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'full_name' => $this->staff?->full_name ?? $this->email,
            'email' => $this->email,
            'roles' => CatalogResource::collection($this->roles),
            'permissions' => app(PermissionService::class)->codesFor($this->resource),
        ];
    }
}
