<?php

// app/Models/PatientAllergy.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Dị ứng thuốc (bảng `patient_allergies`): theo thuốc trong danh mục hoặc theo hoạt chất. */
class PatientAllergy extends Model
{
    use SoftDeletes;

    protected $table = 'patient_allergies';

    protected $fillable = ['patient_id', 'drug_id', 'active_ingredient', 'reaction', 'created_by'];

    public function drug(): BelongsTo
    {
        return $this->belongsTo(Drug::class);
    }
}
