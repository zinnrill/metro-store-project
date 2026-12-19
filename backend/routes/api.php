<?php

use App\Support\ApiResponse;
use Illuminate\Support\Facades\Route;

/*
 * Awalan /api otomatis dari bootstrap/app.php. TIDAK ada awalan v1 (disepakati di Kontrak API Final).
 *
 * Satu file route per modul di routes/api/. Setiap pembuat endpoint hanya mengubah file modulnya
 * sendiri, jadi Backend A dan Backend B tidak bentrok di Git. File ini hanya memuat daftar modul.
 */
Route::get('/health', fn () => ApiResponse::success(['status' => 'ok'], 'Metro Store API is running'));

require __DIR__.'/api/reference.php';   // Backend A (sudah jadi)
require __DIR__.'/api/auth.php';        // Backend A
require __DIR__.'/api/listings.php';    // Backend A
require __DIR__.'/api/need_requests.php'; // Backend B
require __DIR__.'/api/chat.php';        // Backend B
require __DIR__.'/api/offers.php';      // Backend B
require __DIR__.'/api/cod.php';         // Backend B
require __DIR__.'/api/favorites.php';   // Fitur tambahan
require __DIR__.'/api/notifications.php'; // Fitur tambahan
