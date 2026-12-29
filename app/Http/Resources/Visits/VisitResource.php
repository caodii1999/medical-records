<?php

// app/Http/Resources/Visits/VisitResource.php

namespace App\Http\Resources\Visits;

use App\Http\Resources\Common\CatalogResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VisitResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'visit_date' => $this->visit_date,
            'queue_number' => $this->queue_number,
            'status' => new CatalogResource($this->status),
            'priority_type' => $this->priorityType ? new CatalogResource($this->priorityType) : null,
            'reason' => $this->reason,
            'patient' => [
                'id' => $this->patient->id,
                'patient_code' => $this->patient->patient_code,
                'full_name' => $this->patient->full_name,
                'date_of_birth' => $this->patient->date_of_birth->format('Y-m-d'),
                'gender' => $this->patient->gender,
                'phone' => $this->patient->phone,
            ],
            'doctor' => ['id' => $this->doctor->id, 'full_name' => $this->doctor->full_name],
            'specialty' => new CatalogResource($this->specialty),
            'called_at' => $this->called_at?->format('Y-m-d H:i:s'),
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
        ];
    }
}
