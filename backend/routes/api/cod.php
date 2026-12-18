<?php

use App\Http\Controllers\Api\DealController;
use App\Http\Middleware\EnsureActiveBackendBAccount;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', EnsureActiveBackendBAccount::class])->group(function () {
    Route::post('/conversations/{id}/cod-proposals', [DealController::class, 'propose'])->whereNumber('id');
    Route::post('/cod-proposals/{id}/approve', [DealController::class, 'approve'])->whereNumber('id');
    Route::post('/cod-proposals/{id}/reject', [DealController::class, 'rejectCod'])->whereNumber('id');
    Route::get('/me/cod-schedules', [DealController::class, 'schedules']);
});
