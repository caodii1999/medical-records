<?php

// app/Http/Controllers/Api/V1/Admin/AccessLogController.php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ListAccessLogsRequest;
use App\Http\Resources\Admin\AccessLogResource;
use App\Services\Admin\AccessLogService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AccessLogController extends Controller
{
    public function __construct(private readonly AccessLogService $accessLogs) {}

    /** GET /api/v1/access-logs */
    public function index(ListAccessLogsRequest $request): AnonymousResourceCollection
    {
        $filters = $request->safe()->only(['action', 'account_id', 'from', 'to']);

        return AccessLogResource::collection(
            $this->accessLogs->list($filters, (int) $request->validated('per_page', 20)),
        );
    }
}
