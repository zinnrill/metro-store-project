# Metro Store — Backend

## Acuan aktif

- Kontrak API Final (32 endpoint, 15 Desember 2026), implementasi di `routes/api/` dan `docs/api/`.
- `docs/api/KONVENSI_KODE.md` untuk struktur, format respons dan aturan keamanan.
- Migration aktif di `database/migrations/` merupakan riwayat schema yang harus dipertahankan. Dokumen desain lama di `docs/archive/` hanya referensi historis.
- Jika kontrak dan kode berbeda, laporkan dan konfirmasi sebelum mengubah kontrak.

## Scope dan teknik

- Laravel 12, PHP 8.3 sebagai versi uji, MySQL 8 atau SQLite untuk pengujian, Sanctum Bearer token.
- Base path `/api` (bukan `/api/v1`). Data referensi dan registrasi/login bersifat publik; route lain memerlukan autentikasi sesuai kontrak.
- Backend A: akun (5), referensi (3), Market (6). Backend B: Need It (6), Chat (5), Offer (3), COD (4). Health check tidak termasuk 32 endpoint.
- Gunakan Controller tipis, FormRequest, Policy, Service, Resource, ApiResponse, Format, dan Media sesuai pola yang sudah ada.
- Gunakan `EnsureActiveAccount` untuk pemeriksaan akun aktif yang sama di modul yang memakainya. Jangan mengubah kebijakan otorisasi tanpa persetujuan.
- Jaga penyimpanan KTM privat, status kepemilikan dan aturan penutupan percakapan. Jangan masukkan data pribadi, token, atau secret produksi ke Git.
- Fitur di luar kontrak terbaru tidak diimplementasikan otomatis. Migration pada `database/ditunda/` bukan migration aktif.

## Workflow

1. Mulai dari `main` terbaru pada feature branch yang terpisah.
2. Batasi perubahan dalam backend, hindari menyentuh frontend/mobile atau branch rekan.
3. Jalankan `php artisan test`, periksa `php artisan route:list --path=api`, dan pengujian HTTP yang relevan.
4. Buat PR berisi ringkasan, hasil tes nyata, serta catatan migration jika ada. Merge setelah persetujuan.
