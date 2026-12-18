<?php

use Illuminate\Support\Facades\Route;

// MODUL: Jadwal COD dan kalender. Pembuat: Backend B. Kontrak API Final 3.7 (4 endpoint).
Route::middleware('auth:sanctum')->group(function () {
    //   POST /conversations/{id}/cod-proposals
    //   POST /cod-proposals/{id}/approve
    //   POST /cod-proposals/{id}/reject
    //   GET  /me/cod-schedules?month=2026-12
});
