<?php

// app/Http/Controllers/Api/V1/Admin/StaffController.php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ListStaffRequest;
use App\Http\Requests\Admin\SaveStaffRequest;
use App\Http\Resources\Admin\StaffResource;
use App\Http\Resources\Common\CatalogResource;
use App\Models\Role;
use App\Models\Specialty;
use App\Models\Staff;
use App\Services\Admin\StaffService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StaffController extends Controller
{
    public function __construct(private readonly StaffService $staff) {}

    /** GET /api/v1/staff */
    public function index(ListStaffRequest $request): AnonymousResourceCollection
    {
        $filters = $request->safe()->only(['keyword', 'role', 'specialty']);

        return StaffResource::collection(
            $this->staff->list($filters, (int) $request->validated('per_page', 20)),
        );
    }

    /** GET /api/v1/staff/options */
    public function options(): JsonResponse
    {
        return response()->json([
            'roles' => CatalogResource::collection(Role::query()->orderBy('sort_order')->get()),
            'specialties' => CatalogResource::collection(Specialty::query()->where('is_active', true)->orderBy('sort_order')->get()),
        ]);
    }

    /** POST /api/v1/staff */
    public function store(SaveStaffRequest $request): JsonResponse
    {
        return (new StaffResource($this->staff->create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    /** PUT /api/v1/staff/{staff} */
    public function update(SaveStaffRequest $request, Staff $staff): StaffResource
    {
        return new StaffResource($this->staff->update($staff, $request->validated()));
    }
}
