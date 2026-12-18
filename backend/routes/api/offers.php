<?php

use App\Http\Controllers\Api\DealController;
use App\Http\Middleware\EnsureActiveAccount;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', EnsureActiveAccount::class])->group(function () {
    Route::post('/conversations/{id}/offers', [DealController::class, 'offer'])->whereNumber('id');
    Route::post('/offers/{id}/accept', [DealController::class, 'accept'])->whereNumber('id');
    Route::post('/offers/{id}/reject', [DealController::class, 'rejectOffer'])->whereNumber('id');
});
