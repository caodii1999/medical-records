<?php

// app/Http/Resources/Admin/AccessLogResource.php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AccessLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'entity_type' => $this->entity_type,
            'entity_id' => $this->entity_id,
            'detail' => $this->detail,
            'ip_address' => $this->ip_address,
            // Giờ Việt Nam, định dạng "Y-m-d H:i:s"; frontend chỉ định dạng lại, không đổi múi giờ.
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'account' => $this->account ? ['id' => $this->account->id, 'email' => $this->account->email] : null,
        ];
    }
}
