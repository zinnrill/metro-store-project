<?php

namespace Tests\Feature;

use App\Support\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaStorageTest extends TestCase
{
    public function test_bucket_public_upload_has_stable_backend_url_and_redirect(): void
    {
        config(['filesystems.media_storage' => 's3', 'app.url' => 'https://example.test']);
        $disk = Storage::fake('s3');
        $disk->buildTemporaryUrlsUsing(fn ($path, $expiration, $options) => 'https://bucket.example.test/'.$path.'?token=demo');
        $path = Media::storePublic(UploadedFile::fake()->image('item.jpg'), 'listings');
        $this->assertStringStartsWith('s3:public/listings/', $path);
        $key = substr($path, 3);
        $disk->assertExists($key);
        $url = 'https://example.test/api/media/'.substr($key, 7);
        $this->assertSame($url, Media::url($path));
        $this->get('/api/media/'.substr($key, 7))
            ->assertRedirect('https://bucket.example.test/'.$key.'?token=demo');
        Media::delete($path);
        $disk->assertMissing($key);
        $this->get('/api/media/'.substr($key, 7))->assertNotFound();
    }

    public function test_private_ktm_has_no_public_url_and_cannot_be_requested(): void
    {
        config(['filesystems.media_storage' => 's3']);
        $disk = Storage::fake('s3');
        $path = Media::storePrivate(UploadedFile::fake()->image('ktm.png'), 'ktm');
        $this->assertStringStartsWith('s3:private/ktm/', $path);
        $disk->assertExists(substr($path, 3));
        $this->assertNull(Media::url($path));
        $this->assertNull(Media::url('ktm/legacy.png'));
        $this->get('/api/media/ktm/'.basename($path))->assertNotFound();
        $this->get('/api/media/listings/'.basename($path))->assertNotFound();
        Media::delete($path, Media::PRIVATE_DISK);
        $disk->assertMissing(substr($path, 3));
    }

    public function test_existing_local_photos_keep_their_original_disk(): void
    {
        config(['filesystems.media_storage' => 'local']);
        $local = Storage::fake('public');
        $s3 = Storage::fake('s3');
        $path = Media::storePublic(UploadedFile::fake()->image('item.jpg'), 'needs');
        $local->assertExists($path);
        config(['filesystems.media_storage' => 's3']);
        $this->assertSame($local->url($path), Media::url($path));
        Media::delete($path);
        $local->assertMissing($path);
        $this->assertSame([], $s3->allFiles());
    }
}
