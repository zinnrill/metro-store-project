<?php

use Illuminate\Support\Facades\Route;

// MODUL: Akun. Pembuat: Backend A. Kontrak API Final 3.1 (5 endpoint).
//
// Tanpa token:
//   POST /register   multipart: name, nim, email, password, faculty, program, organizations[n], experiences[n], note, terms_accepted_at, ktm_photo
//   POST /login      JSON: email, password
// Route::post('/register', [AuthController::class, 'register']);
// Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    //   POST /logout   -> 204
    //   GET  /me       -> User
    //   PUT  /me       -> User
});
