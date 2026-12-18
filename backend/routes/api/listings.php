<?php

use Illuminate\Support\Facades\Route;

// MODUL: Iklan MARKET. Pembuat: Backend A. Kontrak API Final 3.3 (6 endpoint).
Route::middleware('auth:sanctum')->group(function () {
    //   GET    /listings
    //   GET    /listings/{id}
    //   POST   /listings           multipart
    //   GET    /me/listings
    //   PUT    /listings/{id}      (foto baru: kirim POST dengan _method=PUT, lihat docs/api/KONVENSI_KODE.md)
    //   DELETE /listings/{id}
    // Gunakan ->whereNumber('id') pada route yang memakai {id}.
});
