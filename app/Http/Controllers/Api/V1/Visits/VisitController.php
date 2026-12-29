<?php

// app/Http/Controllers/Api/V1/Visits/VisitController.php

namespace App\Http\Controllers\Api\V1\Visits;

use App\Http\Controllers\Controller;
use App\Http\Requests\Visits\CheckInRequest;
use App\Http\Requests\Visits\CreateVisitRequest;
use App\Http\Requests\Visits\ListTodayVisitsRequest;
use App\Http\Resources\Common\CatalogResource;
use App\Http\Resources\Visits\VisitResource;
use App\Models\Appointment;
use App\Models\PriorityType;
use App\Models\Specialty;
use App\Models\Visit;
use App\Services\Visits\VisitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class VisitController extends Controller
{
    public function __construct(private readonly VisitService $visits) {}

    /** GET /api/v1/visits/options */
    public function options(): JsonResponse
    {
        $specialties = Specialty::query()
            ->with(['staff' => fn ($q) => $q->where('is_active', true)->orderBy('full_name')])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'specialties' => $specialties->map(fn (Specialty $specialty) => [
                'code' => $specialty->code,
                'name' => $specialty->name,
                'doctors' => $specialty->staff->map->only(['id', 'full_name']),
            ]),
            'priority_types' => CatalogResource::collection(PriorityType::query()->orderBy('sort_order')->get()),
        ]);
    }

    /** GET /api/v1/visits/today */
    public function today(ListTodayVisitsRequest $request): AnonymousResourceCollection
    {
        return VisitResource::collection($this->visits->today($request->validated('doctor_id')));
    }

    /** POST /api/v1/visits */
    public function store(CreateVisitRequest $request): JsonResponse
    {
        return $this->created($this->visits->create($request->validated()));
    }

    /** POST /api/v1/appointments/{appointment}/check-in */
    public function checkIn(CheckInRequest $request, Appointment $appointment): JsonResponse
    {
        return $this->created($this->visits->checkIn($appointment, $request->validated('priority_type')));
    }

    /** POST /api/v1/visits/{visit}/cancel */
    public function cancel(Visit $visit): VisitResource
    {
        return new VisitResource($this->visits->cancel($visit));
    }

    private function created(Visit $visit): JsonResponse
    {
        return (new VisitResource($visit))->response()->setStatusCode(201);
    }
}
