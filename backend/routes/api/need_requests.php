<?php

use App\Http\Controllers\Api\NeedRequestController;
use App\Http\Middleware\EnsureActiveAccount;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', EnsureActiveAccount::class])->group(function () {
    Route::get('/need-requests', [NeedRequestController::class, 'index']);
    Route::get('/need-requests/{id}', [NeedRequestController::class, 'show'])->whereNumber('id');
    Route::post('/need-requests', [NeedRequestController::class, 'store']);
    Route::get('/me/need-requests', [NeedRequestController::class, 'mine']);
    Route::put('/need-requests/{id}', [NeedRequestController::class, 'update'])->whereNumber('id');
    Route::delete('/need-requests/{id}', [NeedRequestController::class, 'destroy'])->whereNumber('id');
});
