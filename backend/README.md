# Metro Store — Backend API

REST API marketplace mahasiswa untuk klien frontend web dan mobile. Laravel 12, Sanctum Bearer token, MySQL/SQLite. Target Kontrak API Final: 32 endpoint utama (14 Backend A dan 18 Backend B), ditambah health check.

## Struktur

```text
app/
  Http/Controllers/Api/  # Endpoint controllers
  Http/Middleware/       # Middleware bersama
  Http/Requests/         # Validasi input
  Http/Resources/        # Respons API
  Models/                # Eloquent & relasi
  Policies/              # Otorisasi
  Services/              # Aturan bisnis
  Support/               # Response, format, media
database/
  migrations/            # Schema aktif
  seeders/               # Data referensi dan demo
  ditunda/               # Migration nonaktif (di luar kontrak)
docs/
  api/                   # Konvensi & koleksi Postman
  archive/               # Dokumen desain lama
routes/api/              # Satu file per modul
tests/                   # Unit, feature dan concurrency
```

## Menjalankan di laptop

Prasyarat: PHP 8.3 (versi yang diuji), Composer, extension PDO untuk MySQL/SQLite, GD, dan extension standar Laravel. Node/npm tidak diperlukan untuk menjalankan API; frontend/mobile terpisah.

Dari root repository:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Untuk SQLite lokal, buat file database jika belum ada:

```bash
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
```

Untuk MySQL, buat database kosong lalu sesuaikan `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env`. Jangan commit kredensial. Konfigurasi `APP_URL` ke alamat API yang dapat diakses klien.

```bash
php artisan migrate
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Seed data demo hanya untuk lingkungan lokal/uji sesuai kebutuhan:

```bash
php artisan db:seed
```

**Jangan jalankan seeder demo di produksi.** Untuk akses dari HP pada jaringan lokal, gunakan `--host=0.0.0.0` dan alamat IP laptop sebagai `APP_URL` serta base URL klien. Jangan mengekspos server development ke internet.

## API

Base URL lokal: `http://127.0.0.1:8000/api`.

```bash
curl -H "Accept: application/json" http://127.0.0.1:8000/api/health
php artisan route:list --path=api
```

Endpoint selain referensi, register, login dan health memerlukan token Bearer sesuai kontrak. Lihat [dokumentasi API](docs/api/README.md) dan [konvensi kode](docs/api/KONVENSI_KODE.md).

## Pengujian

```bash
php artisan test
```

Default PHPUnit menggunakan SQLite in-memory. Tes persaingan COD sengaja dilewati pada SQLite; untuk menjalankannya, gunakan database MySQL **khusus uji** dan set `DB_CONNECTION=mysql` serta kredensial uji sebelum menjalankan tes. Jangan mengarahkan tes ke database asli karena migration pengujian dapat mereset database.

Smoke test Postman/Newman: siapkan server di database uji baru dengan seed demo, kemudian buat fixture foto dari folder backend:

```bash
php -r '$im=imagecreatetruecolor(32,32); imagepng($im,"storage/app/postman-fixture.png"); imagedestroy($im);'
npx --yes --package=newman@6.2.1 newman run docs/api/Metro_Store.smoke.postman_collection.json --working-dir . --no-insecure-file-read --bail
```

Node.js/npm diperlukan hanya jika menjalankan Newman melalui perintah di atas. Jangan menjalankan smoke test terhadap data nyata; tes melakukan create/update/delete. Gunakan ulang database uji yang bersih untuk setiap run.

## Batasan

Kode API siap untuk integrasi berdasarkan pengujian; deployment, tes dengan klien web/mobile nyata, dan fitur di luar Kontrak API Final bukan bagian dari status kelulusan backend.
