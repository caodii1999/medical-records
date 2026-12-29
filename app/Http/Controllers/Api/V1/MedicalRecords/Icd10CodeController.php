<?php

// app/Http/Controllers/Api/V1/MedicalRecords/Icd10CodeController.php

namespace App\Http\Controllers\Api\V1\MedicalRecords;

use App\Http\Controllers\Controller;
use App\Http\Requests\MedicalRecords\SearchIcd10CodesRequest;
use App\Http\Resources\Common\CatalogResource;
use App\Models\Icd10Code;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class Icd10CodeController extends Controller
{
    /** GET /api/v1/icd10-codes: tối đa 20 mã khớp đầu mã hoặc tên bệnh. */
    public function index(SearchIcd10CodesRequest $request): AnonymousResourceCollection
    {
        $keyword = $request->validated('keyword');

        return CatalogResource::collection(
            Icd10Code::query()
                ->when($keyword, fn ($q) => $q->whereLike('code', "{$keyword}%")->orWhereLike('name', "%{$keyword}%"))
                ->orderBy('code')
                ->limit(20)
                ->get(),
        );
    }
}
