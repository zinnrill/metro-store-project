<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * Local media remains supported for Laragon and legacy records.
 * New bucket records carry a disk marker so existing paths are not reinterpreted.
 */
class Media
{
    public const PUBLIC_DISK = 'public';
    public const PRIVATE_DISK = 'local';

    public const IMAGE_RULES = ['file', 'image', 'mimes:jpeg,png,webp', 'max:5120'];

    public static function storePublic(UploadedFile $file, string $directory): string
    {
        if (! in_array($directory, ['listings', 'needs'], true)) {
            throw new RuntimeException('Invalid public media directory.');
        }

        return self::store($file, $directory, self::PUBLIC_DISK);
    }

    public static function storePrivate(UploadedFile $file, string $directory): string
    {
        return self::store($file, $directory, self::PRIVATE_DISK);
    }

    private static function store(UploadedFile $file, string $directory, string $disk): string
    {
        $useS3 = config('filesystems.media_storage') === 's3';
        $prefix = $disk === self::PUBLIC_DISK ? 'public/' : 'private/';
        $path = $file->store($useS3 ? $prefix.$directory : $directory, $useS3 ? 's3' : $disk);

        if (! is_string($path) || $path === '') {
            throw new RuntimeException('Media upload failed.');
        }

        return $useS3 ? 's3:'.$path : $path;
    }

    public static function url(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 's3:')) {
            $key = substr($path, 3);
            return self::isPublicKey($key)
                ? rtrim(config('app.url'), '/').'/api/media/'.substr($key, 7)
                : null;
        }

        return str_starts_with($path, 'listings/') || str_starts_with($path, 'needs/')
            ? Storage::disk(self::PUBLIC_DISK)->url($path)
            : null;
    }

    public static function isPublicKey(string $key): bool
    {
        return preg_match('~\Apublic/(listings|needs)/[A-Za-z0-9]{40}\.(jpg|jpeg|png|webp)\z~', $key) === 1;
    }

    public static function publicTemporaryUrl(string $key): string
    {
        abort_unless(self::isPublicKey($key), 404);
        $disk = Storage::disk('s3');
        abort_unless($disk->exists($key), 404);

        return $disk->temporaryUrl($key, now()->addMinutes(5));
    }

    public static function delete(?string $path, string $disk = self::PUBLIC_DISK): void
    {
        if (! $path) {
            return;
        }

        if (str_starts_with($path, 's3:')) {
            $key = substr($path, 3);
            $prefix = $disk === self::PUBLIC_DISK ? 'public/' : 'private/';
            if (! str_starts_with($key, $prefix)) {
                throw new RuntimeException('Invalid media disk.');
            }
            Storage::disk('s3')->delete($key);
            return;
        }

        Storage::disk($disk)->delete($path);
    }
}
