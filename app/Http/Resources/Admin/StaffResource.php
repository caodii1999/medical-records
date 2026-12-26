<?php

// app/Http/Resources/Admin/StaffResource.php

namespace App\Http\Resources\Admin;

use App\Http\Resources\Common\CatalogResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StaffResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'phone' => $this->phone,
            'email' => $this->account?->email,
            'is_active' => $this->is_active && $this->account?->is_active,
            'specialty' => $this->specialty ? new CatalogResource($this->specialty) : null,
            'roles' => CatalogResource::collection($this->account?->roles ?? collect()),
        ];
    }
}
