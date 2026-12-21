<?php

use App\Support\ApiResponse;
use App\Support\Media;
use Illuminate\Support\Facades\Route;

/*
 * Awalan /api otomatis dari bootstrap/app.php. TIDAK ada awalan v1 (disepakati di Kontrak API Final).
 *
 * Satu file route per modul di routes/api/. Setiap pembuat endpoint hanya mengubah file modulnya
 * sendiri, jadi Backend A dan Backend B tidak bentrok di Git. File ini hanya memuat daftar modul.
 */
Route::get('/health', fn () => ApiResponse::success(['status' => 'ok'], 'Metro Store API is running'));

// Public listing/Need It photos only; private identity documents cannot be resolved here.
Route::get('/media/{directory}/{filename}', function (string $directory, string $filename) {
    return redirect()->away(Media::publicTemporaryUrl('public/'.$directory.'/'.$filename))
        ->header('Cache-Control', 'private, no-store');
})->where('directory', 'listings|needs')->where('filename', '[A-Za-z0-9]{40}\.(jpg|jpeg|png|webp)')
    ->middleware('throttle:120,1');

require __DIR__.'/api/reference.php';   // Backend A (sudah jadi)
require __DIR__.'/api/auth.php';        // Backend A
require __DIR__.'/api/listings.php';    // Backend A
require __DIR__.'/api/need_requests.php'; // Backend B
require __DIR__.'/api/chat.php';        // Backend B
require __DIR__.'/api/offers.php';      // Backend B
require __DIR__.'/api/cod.php';         // Backend B
require __DIR__.'/api/favorites.php';   // Fitur tambahan
require __DIR__.'/api/notifications.php'; // Fitur tambahan
