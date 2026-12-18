<?php

use App\Http\Controllers\Api\ConversationController;
use App\Http\Middleware\EnsureActiveBackendBAccount;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', EnsureActiveBackendBAccount::class])->group(function () {
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{id}/messages', [ConversationController::class, 'messages'])->whereNumber('id');
    Route::post('/conversations/{id}/messages', [ConversationController::class, 'send'])->whereNumber('id')->middleware('throttle:60,1');
    Route::post('/conversations/{id}/read', [ConversationController::class, 'read'])->whereNumber('id');
});
