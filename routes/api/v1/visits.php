<?php

// routes/api/v1/visits.php

use App\Http\Controllers\Api\V1\Visits\DoctorQueueController;
use App\Http\Controllers\Api\V1\Visits\VisitController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::middleware('permission:visit.manage')->group(function () {
        Route::get('visits/options', [VisitController::class, 'options']);
        Route::get('visits/today', [VisitController::class, 'today']);
        Route::post('visits', [VisitController::class, 'store']);
        Route::post('visits/{visit}/cancel', [VisitController::class, 'cancel']);
    });

    Route::post('appointments/{appointment}/check-in', [VisitController::class, 'checkIn'])
        ->middleware('permission:appointment.manage');

    Route::middleware('permission:medical_record.manage')->group(function () {
        Route::get('doctor/queue', [DoctorQueueController::class, 'index']);
        Route::post('doctor/queue/call-next', [DoctorQueueController::class, 'callNext']);
    });
});
