<?php

// routes/api.php
// Laravel tự thêm tiền tố /api; mỗi module một file route, thêm module mới = thêm một dòng require.

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    require __DIR__.'/api/v1/auth.php';
    require __DIR__.'/api/v1/admin.php';
    require __DIR__.'/api/v1/visits.php';
    require __DIR__.'/api/v1/medical-records.php';
});
