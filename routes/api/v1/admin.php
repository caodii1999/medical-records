<?php

// routes/api/v1/admin.php

use App\Http\Controllers\Api\V1\Admin\AccessLogController;
use App\Http\Controllers\Api\V1\Admin\StaffController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'permission:staff.manage'])->group(function () {
    Route::get('staff', [StaffController::class, 'index']);
    Route::get('staff/options', [StaffController::class, 'options']);
    Route::post('staff', [StaffController::class, 'store']);
    Route::put('staff/{staff}', [StaffController::class, 'update']);

    Route::get('access-logs', [AccessLogController::class, 'index']);
});
