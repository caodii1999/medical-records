<?php

// app/Http/Controllers/Api/V1/MedicalRecords/ExamController.php

namespace App\Http\Controllers\Api\V1\MedicalRecords;

use App\Http\Controllers\Controller;
use App\Http\Requests\MedicalRecords\CreateAddendumRequest;
use App\Http\Requests\MedicalRecords\SaveMedicalRecordRequest;
use App\Http\Requests\MedicalRecords\SaveVitalSignsRequest;
use App\Http\Resources\MedicalRecords\ExamResource;
use App\Models\Visit;
use App\Services\MedicalRecords\ExamService;

class ExamController extends Controller
{
    public function __construct(private readonly ExamService $exams) {}

    /** GET /api/v1/visits/{visit}/exam */
    public function show(Visit $visit): ExamResource
    {
        return new ExamResource($this->exams->show($visit));
    }

    /** PUT /api/v1/visits/{visit}/vital-signs */
    public function saveVitalSigns(SaveVitalSignsRequest $request, Visit $visit): ExamResource
    {
        return new ExamResource($this->exams->saveVitalSigns($visit, $request->validated('vital_signs')));
    }

    /** PUT /api/v1/visits/{visit}/medical-record */
    public function saveRecord(SaveMedicalRecordRequest $request, Visit $visit): ExamResource
    {
        return new ExamResource($this->exams->saveRecord($visit, $request->validated()));
    }

    /** POST /api/v1/visits/{visit}/medical-record/lock */
    public function lock(Visit $visit): ExamResource
    {
        return new ExamResource($this->exams->lock($visit));
    }

    /** POST /api/v1/visits/{visit}/medical-record/addenda */
    public function addAddendum(CreateAddendumRequest $request, Visit $visit): ExamResource
    {
        return new ExamResource($this->exams->addAddendum($visit, $request->validated('content')));
    }
}
