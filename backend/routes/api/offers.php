<?php

use Illuminate\Support\Facades\Route;

// MODUL: Penawaran harga. Pembuat: Backend B. Kontrak API Final 3.6 (3 endpoint).
Route::middleware('auth:sanctum')->group(function () {
    //   POST /conversations/{id}/offers
    //   POST /offers/{id}/accept
    //   POST /offers/{id}/reject
});
