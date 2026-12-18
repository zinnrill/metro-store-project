<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Penyimpanan berkas. Foto iklan dan kebutuhan masuk disk 'public' (bisa dibuka lewat photo_url).
 * Foto KTM masuk disk 'local' (privat, tidak pernah punya URL publik).
 *
 * photo_url memakai APP_URL, jadi APP_URL di .env harus berisi alamat yang dipakai FE dan Mobile,
 * contoh http://192.168.1.5:8000. Jalankan sekali: php artisan storage:link
 */
class Media
{
    public const PUBLIC_DISK = 'public';
    public const PRIVATE_DISK = 'local';

    /** Aturan validasi gambar (JPEG, PNG, WebP, maksimal 5 MB). Isi file ikut dicek, bukan hanya ekstensi. */
    public const IMAGE_RULES = ['file', 'image', 'mimes:jpeg,png,webp', 'max:5120'];

    public static function storePublic(UploadedFile $file, string $directory): string
    {
        return $file->store($directory, self::PUBLIC_DISK);
    }

    public static function storePrivate(UploadedFile $file, string $directory): string
    {
        return $file->store($directory, self::PRIVATE_DISK);
    }

    public static function url(?string $path): ?string
    {
        return $path ? Storage::disk(self::PUBLIC_DISK)->url($path) : null;
    }

    public static function delete(?string $path, string $disk = self::PUBLIC_DISK): void
    {
        if ($path) {
            Storage::disk($disk)->delete($path);
        }
    }
}
