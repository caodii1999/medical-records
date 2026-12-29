<?php

// app/Http/Controllers/Api/V1/Visits/DoctorQueueController.php

namespace App\Http\Controllers\Api\V1\Visits;

use App\Http\Controllers\Controller;
use App\Http\Resources\Visits\VisitResource;
use App\Services\Visits\VisitService;
use Illuminate\Http\JsonResponse;

/** Hàng đợi khám của bác sĩ đang đăng nhập. */
class DoctorQueueController extends Controller
{
    public function __construct(private readonly VisitService $visits) {}

    /** GET /api/v1/doctor/queue */
    public function index(): JsonResponse
    {
        ['current' => $current, 'waiting' => $waiting] = $this->visits->doctorQueue();

        return response()->json([
            'current' => $current ? new VisitResource($current) : null,
            'waiting' => VisitResource::collection($waiting),
        ]);
    }

    /** POST /api/v1/doctor/queue/call-next */
    public function callNext(): VisitResource
    {
        return new VisitResource($this->visits->callNext());
    }
}
