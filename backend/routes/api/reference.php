<?php

use App\Http\Controllers\Api\ReferenceController;
use Illuminate\Support\Facades\Route;

// Kontrak API Final 3.2. Tanpa login karena formulir registrasi memakainya sebelum akun ada.
Route::get('/faculties', [ReferenceController::class, 'faculties']);
Route::get('/organizations', [ReferenceController::class, 'organizations']);
Route::get('/categories', [ReferenceController::class, 'categories']);
