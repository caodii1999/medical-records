<?php

// routes/api/v1/medical-records.php

use App\Http\Controllers\Api\V1\MedicalRecords\ExamController;
use App\Http\Controllers\Api\V1\MedicalRecords\Icd10CodeController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'permission:medical_record.manage'])->group(function () {
    Route::get('icd10-codes', [Icd10CodeController::class, 'index']);
    Route::get('visits/{visit}/exam', [ExamController::class, 'show']);
    Route::put('visits/{visit}/vital-signs', [ExamController::class, 'saveVitalSigns']);
    Route::put('visits/{visit}/medical-record', [ExamController::class, 'saveRecord']);
    Route::post('visits/{visit}/medical-record/lock', [ExamController::class, 'lock']);
    Route::post('visits/{visit}/medical-record/addenda', [ExamController::class, 'addAddendum']);
});
