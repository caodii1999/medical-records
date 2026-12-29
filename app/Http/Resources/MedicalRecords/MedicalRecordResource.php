<?php

// app/Http/Resources/MedicalRecords/MedicalRecordResource.php

namespace App\Http\Resources\MedicalRecords;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MedicalRecordResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'symptoms' => $this->symptoms,
            'examination' => $this->examination,
            'treatment_plan' => $this->treatment_plan,
            'diagnoses' => $this->diagnoses->map(fn ($diagnosis) => [
                'code' => $diagnosis->code,
                'name' => $diagnosis->name,
                'is_primary' => (bool) $diagnosis->pivot->is_primary,
                'note' => $diagnosis->pivot->note,
            ]),
            'is_locked' => $this->is_locked,
            'locked_at' => $this->locked_at?->format('Y-m-d H:i:s'),
            'addenda' => $this->addenda->map(fn ($addendum) => [
                'content' => $addendum->content,
                'author' => $addendum->author->staff?->full_name,
                'created_at' => $addendum->created_at->format('Y-m-d H:i:s'),
            ]),
        ];
    }
}
