<?php

use App\Http\Controllers\Api\ListingController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/listings', [ListingController::class, 'index']);
    Route::get('/listings/{id}', [ListingController::class, 'show'])->whereNumber('id');
    Route::post('/listings', [ListingController::class, 'store']);
    Route::get('/me/listings', [ListingController::class, 'mine']);
    Route::put('/listings/{id}', [ListingController::class, 'update'])->whereNumber('id');
    Route::delete('/listings/{id}', [ListingController::class, 'destroy'])->whereNumber('id');
});
