# Metro Store — API Contract v1.0 (Panduan Sederhana)

**Status:** Draft untuk review tim. API belum dibuat atau diuji. Panduan ini merangkum kontrak teknis v1.0; simpan dokumen lengkap sebagai acuan detail.

## 1. Cara membaca API

API adalah penghubung aplikasi web/mobile dengan backend Laravel. Contoh: saat pengguna menekan Login, aplikasi mengirim email dan password ke backend, lalu menerima hasil pemeriksaan.

Semua alamat di tabel diawali `/api/v1`. Contoh: `/auth/login` berarti `/api/v1/auth/login`.

| Method | Arti |
|---|---|
| GET | Mengambil data |
| POST | Mengirim data atau menjalankan tindakan |
| PUT | Mengatur atau mengganti data |
| PATCH | Mengubah sebagian data |
| DELETE | Menghapus data atau hubungan |

**Cara membaca tabel:** `?` berarti tidak wajib; `{id}` diganti dengan ID data; `—` berarti tidak perlu mengirim data tambahan. Nama field tetap sama seperti kontrak teknis.

**Siapa yang boleh menggunakan API:** Publik = tanpa login; Akun aktif = sudah login; Terverifikasi = mahasiswa aktif yang sudah diverifikasi; Admin = admin aktif. Pemilik/peserta/penerima berarti hanya pihak terkait yang boleh mengakses. Akses pencarian sebelum verifikasi masih usulan.

**Kode hasil:** 200 berhasil; 201 data baru dibuat; 202 permintaan diterima; 204 berhasil tanpa isi respons; 302 dialihkan ke halaman lain; 400 permintaan rusak; 401 belum terautentikasi; 403 tidak punya izin; 404 data tidak ditemukan; 409 konflik; 413 file/request terlalu besar; 422 input tidak valid; 429 terlalu banyak permintaan; 500 kesalahan server.

## 2. Authentication — Backend A

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Daftar akun | POST `/auth/register` | Publik | name, email, password, password_confirmation | 201 akun sendiri | AUTH-01–03 |
| Masuk akun | POST `/auth/login` | Publik | email, password, device_name? | 200 data login | AUTH-07–08,12 |
| Keluar akun | POST `/auth/logout` | Akun aktif | — | 204 | AUTH-07 |
| Minta reset password | POST `/auth/forgot-password` | Publik | email | 202 pesan generik | AUTH-09 |
| Buat password baru | POST `/auth/reset-password` | Publik | email, token, password, password_confirmation | 204 | AUTH-09 |
| Kirim ulang email verifikasi | POST `/auth/email/resend` | Akun aktif | — | 202 | AUTH-06,08 |
| Verifikasi email | GET `/auth/email/verify/{id}/{hash}` | Publik | signed URL, expires, signature | 200/redirect | AUTH-06 |
| Mulai login Google/Microsoft | GET `/auth/oauth/{provider}/redirect` | Publik | client=web/mobile | 302 | AUTH-04–05,10 |
| Terima hasil login provider | GET `/auth/oauth/{provider}/callback` | Publik | code, state (provider) | 302 ke tujuan terdaftar | AUTH-04–05 |
| Tukar kode login mobile | POST `/auth/oauth/exchange` | Publik | handoff_code, device_name | 200 data login | AUTH-04 |
| Hubungkan metode login | POST `/auth/providers/{provider}/link` | Akun aktif | bukti autentikasi ulang | 200 authorization_url | AUTH-05 |
| Lepas metode login | DELETE `/auth/providers/{provider}` | Akun aktif | bukti autentikasi ulang | 204 | AUTH-13 |
| Atur password | PUT `/auth/password` | Akun aktif | password, password_confirmation, bukti autentikasi ulang | 204 | AUTH-03,13 |
| Nonaktifkan akun | POST `/auth/deactivate` | Akun aktif | bukti autentikasi ulang | 204 | AUTH-11–12 |

**Aturan penting:** Satu mahasiswa satu akun, bisa memakai beberapa metode login. Jangan otomatis menghubungkan akun hanya karena email sama. Akun nonaktif atau ditangguhkan tidak boleh login. Metode login terakhir tidak boleh dilepas.

## 3. User Management — Backend A

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Lihat akun sendiri | GET `/me` | Akun aktif | — | 200 akun sendiri | USR-08 |
| Ubah nama | PATCH `/me` | Akun aktif | name | 200 akun sendiri | USR-07 |
| Lihat fakultas | GET `/faculties` | Akun aktif | page?, per_page? | 200 daftar fakultas | USR-03 |
| Lihat program studi | GET `/study-programs` | Akun aktif | faculty_id, page?, per_page? | 200 daftar program studi | USR-03 |
| Isi profil mahasiswa | PUT `/me/student-profile` | Akun aktif | nim, study_program_id, admission_year?, bio? | 200 profil mahasiswa | USR-01–04,07 |
| Ubah profil mahasiswa | PATCH `/me/student-profile` | Akun aktif | bio?, nim?, study_program_id?, admission_year? | 200 profil mahasiswa | USR-07 |
| Unggah foto profil | PUT `/me/avatar` | Akun aktif | avatar (file) | 200 profil mahasiswa | USR-10 |
| Atur privasi | PATCH `/me/privacy` | Akun aktif | privacy_settings | 200 profil mahasiswa | USR-08 |
| Lihat profil pengguna lain | GET `/users/{id}` | Terverifikasi | — | 200 profil publik | USR-08, AUTH-11 |
| Lihat organisasi | GET `/organizations` | Akun aktif | q?, page?, per_page? | 200 daftar organisasi | USR-09 |
| Gabung organisasi pada profil | PUT `/me/organizations/{id}` | Akun aktif | position? | 200 keanggotaan | USR-09 |
| Hapus organisasi dari profil | DELETE `/me/organizations/{id}` | Akun aktif | — | 204 | USR-09 |
| Ajukan verifikasi KTM | POST `/me/verifications` | Akun aktif | ktm (file) | 201 pengajuan verifikasi | USR-05,11–14 |
| Lihat riwayat verifikasi | GET `/me/verifications` | Akun aktif | page?, per_page? | 200 daftar pengajuan verifikasi | USR-11–14 |
| Lihat KTM sendiri | GET `/me/verifications/{id}/ktm` | Akun aktif | — | 200 file privat | USR-12 |

**Aturan penting:** NIM unik. KTM hanya dapat dibuka pemilik pengajuan dan admin berwenang. Perubahan identitas terverifikasi memerlukan verifikasi ulang (usulan).

## 4. Marketplace — Backend A

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Lihat kategori | GET `/categories` | Akun aktif | type?, page?, per_page? | 200 daftar kategori | MKT-01–02 |
| Cari iklan | GET `/listings` | Terverifikasi | q?, category_id?, type?, min_price?, max_price?, sort?, page?, per_page? | 200 daftar iklan | MKT-07,11 |
| Lihat detail iklan | GET `/listings/{id}` | Terverifikasi | — | 200 iklan | MKT-07 |
| Lihat iklan sendiri | GET `/me/listings` | Terverifikasi | status?, page?, per_page? | 200 daftar iklan | MKT-05 |
| Buat iklan | POST `/listings` | Terverifikasi | category_id, title, description, price, condition?, is_negotiable?, images[]? | 201 iklan | MKT-01–06,09 |
| Ubah iklan | PATCH `/listings/{id}` | Terverifikasi, pemilik | category_id?, title?, description?, price?, condition?, is_negotiable? | 200 iklan | MKT-03–05 |
| Ubah status iklan | PATCH `/listings/{id}/status` | Terverifikasi, pemilik | status | 200 iklan | MKT-05–06,12 |
| Hapus iklan | DELETE `/listings/{id}` | Terverifikasi, pemilik | — | 204 disembunyikan dari aplikasi | MKT-08 |
| Tambah foto iklan | POST `/listings/{id}/images` | Terverifikasi, pemilik | images[] | 201 daftar foto | MKT-09 |
| Hapus foto iklan | DELETE `/listings/{id}/images/{image_id}` | Terverifikasi, pemilik | — | 204 | MKT-09 |
| Atur urutan foto | PUT `/listings/{id}/images/order` | Terverifikasi, pemilik | image_ids[] (semua gambar saat ini) | 200 daftar foto | MKT-09 |
| Lihat iklan tersimpan | GET `/me/saved-listings` | Terverifikasi | page?, per_page? | 200 daftar iklan | MKT-10 |
| Simpan iklan | PUT `/me/saved-listings/{id}` | Terverifikasi | — | 204 hasil tetap sama jika diulang | MKT-10 |
| Batalkan simpan iklan | DELETE `/me/saved-listings/{id}` | Terverifikasi | — | 204 hasil tetap sama jika diulang | MKT-10 |

**Aturan penting:** Harga Rp0 boleh; harga negatif tidak boleh. Maksimal 5 foto. Hanya pemilik yang dapat mengubah iklan. Tidak ada keranjang, pembayaran, pengiriman atau lelang.

## 5. Need It — Backend B

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Cari permintaan | GET `/need-requests` | Terverifikasi | q?, category_id?, page?, per_page? | 200 daftar permintaan | NEED-01–04 |
| Lihat detail permintaan | GET `/need-requests/{id}` | Terverifikasi | — | 200 permintaan | NEED-04 |
| Lihat permintaan sendiri | GET `/me/need-requests` | Terverifikasi | status?, page?, per_page? | 200 daftar permintaan | NEED-03 |
| Buat permintaan | POST `/need-requests` | Terverifikasi | category_id, title, description, budget? | 201 permintaan | NEED-01–03 |
| Ubah permintaan | PATCH `/need-requests/{id}` | Terverifikasi, pemilik | category_id?, title?, description?, budget? | 200 permintaan | NEED-02–03 |
| Ubah status permintaan | PATCH `/need-requests/{id}/status` | Terverifikasi, pemilik | status | 200 permintaan | NEED-03,07 |
| Hapus permintaan | DELETE `/need-requests/{id}` | Terverifikasi, pemilik | — | 204 disembunyikan dari aplikasi | NEED-08 |

**Aturan penting:** Pengguna mencari barang/jasa melalui permintaan. Jika ingin menawarkan sesuatu, langsung chat; tidak ada fitur offer terpisah.

## 6. Chat — Backend B

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Mulai atau buka chat | POST `/conversations` | Terverifikasi | listing_id ATAU need_request_id | 201 baru / 200 lama percakapan | CHAT-02–04,10 |
| Lihat daftar chat | GET `/conversations` | Terverifikasi, peserta | page?, per_page? | 200 daftar percakapan | CHAT-05 |
| Lihat detail chat | GET `/conversations/{id}` | Terverifikasi, peserta | — | 200 percakapan | CHAT-05 |
| Lihat riwayat pesan | GET `/conversations/{id}/messages` | Terverifikasi, peserta | page?, per_page? | 200 daftar pesan | CHAT-05,08 |
| Kirim pesan | POST `/conversations/{id}/messages` | Terverifikasi, peserta | message_type, body?, attachment? (file) | 201 pesan | CHAT-05–08 |
| Buka lampiran pesan | GET `/conversations/{id}/messages/{message_id}/attachment` | Terverifikasi, peserta | — | 200 file privat | CHAT-05 |
| Tandai chat dibaca | PUT `/conversations/{id}/read` | Terverifikasi, peserta | — | 200 {last_read_at} | CHAT-09 |
| Izinkan koneksi chat real-time | POST `/broadcasting/auth` | Akun aktif | socket_id, channel_name | 200 izin koneksi bertanda tangan | CHAT-05 |

**Aturan penting:** Satu chat untuk pasangan pengguna dan konteks yang sama. Tidak boleh chat diri sendiri. Hanya peserta yang boleh membuka chat. Pesan disimpan sebelum dikirim real-time.

## 7. Notification — Backend B

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Lihat notifikasi | GET `/notifications` | Akun aktif | unread?, page?, per_page? | 200 daftar notifikasi | NTF-01–06 |
| Hitung notifikasi belum dibaca | GET `/notifications/unread-count` | Akun aktif | — | 200 {count} | NTF-05 |
| Tandai notifikasi dibaca | PUT `/notifications/{id}/read` | Akun aktif, penerima | — | 200 notifikasi | NTF-01–02 |
| Tandai semua dibaca | PUT `/notifications/read-all` | Akun aktif | — | 204 | NTF-01–02 |
| Daftarkan perangkat untuk push | POST `/device-tokens` | Akun aktif | token, platform | 200/201 {id,platform} | NTF-07–09 |
| Hapus pendaftaran perangkat | DELETE `/device-tokens/{id}` | Akun aktif, pemilik | — | 204 | NTF-08 |

**Aturan penting:** Notifikasi hanya untuk penerima. Device token adalah alamat pengiriman push ke perangkat. Token mentah tidak dikembalikan. FCM masih usulan.

## 8. Admin & Moderation — Penanggung jawab belum ditetapkan

| Fitur | Method & endpoint | Akses | Data dikirim | Hasil berhasil | Rule ID |
|---|---|---|---|---|---|
| Kirim laporan | POST `/reports` | Terverifikasi | reported_user_id ATAU listing_id ATAU need_request_id, reason | 201 laporan | ADM-03–04 |
| Lihat laporan sendiri | GET `/me/reports` | Terverifikasi | page?, per_page? | 200 daftar laporan | ADM-03 |
| Lihat daftar pengajuan KTM | GET `/admin/verifications` | Admin | status?, page?, per_page? | 200 daftar pengajuan verifikasi | USR-05, ADM-01–02 |
| Lihat detail pengajuan KTM | GET `/admin/verifications/{id}` | Admin | — | 200 pengajuan verifikasi + data identitas untuk pemeriksaan | USR-05,12 |
| Buka foto KTM | GET `/admin/verifications/{id}/ktm` | Admin | — | 200 file privat | USR-12 |
| Setujui atau tolak KTM | POST `/admin/verifications/{id}/review` | Admin | status=approved/rejected, rejection_reason? | 200 pengajuan verifikasi | USR-13–14, ADM-08 |
| Lihat daftar laporan | GET `/admin/reports` | Admin | status?, page?, per_page? | 200 daftar laporan | ADM-04 |
| Lihat detail laporan | GET `/admin/reports/{id}` | Admin | — | 200 laporan | ADM-04 |
| Tinjau laporan | POST `/admin/reports/{id}/review` | Admin | status=resolved/dismissed, action?, reason? | 200 laporan | ADM-04–06 |
| Lakukan moderasi | POST `/admin/moderation-actions` | Admin | target_user_id ATAU listing_id ATAU need_request_id, action, reason | 201 catatan moderasi | ADM-05–07 |
| Lihat riwayat moderasi | GET `/admin/moderation-logs` | Admin | page?, per_page? | 200 daftar catatan moderasi | ADM-07 |

**Aturan penting:** Admin memeriksa KTM dan laporan. Laporan hanya boleh memiliki satu target. Tindakan moderasi harus memiliki alasan dan catatan. Penanggung jawab modul belum ditetapkan.

## 9. Contoh nyata: membuat iklan

Frontend mengirim `POST /api/v1/listings` dengan data berikut:

```json
{"category_id":"2","title":"Buku kalkulus","description":"Buku bekas layak pakai","price":"0.00","condition":"used","is_negotiable":false}
```

Backend mengembalikan status 201 dan data iklan:

```json
{"data":{"id":"42","user_id":"7","category_id":"2","title":"Buku kalkulus","description":"Buku bekas layak pakai","price":"0.00","condition":"used","is_negotiable":false,"status":"active","images":[],"created_at":"2026-12-09T01:00:00Z","updated_at":"2026-12-09T01:00:00Z"}}
```

Frontend dapat menampilkan iklan yang baru dibuat. Jika harga negatif, backend menolak dengan 422.

## 10. Kesepakatan teknis singkat

- Web first-party memakai cookie sesi dan CSRF; mobile memakai Sanctum Bearer token. Konfigurasi masih perlu disepakati.
- Data biasa memakai JSON; unggahan file memakai multipart/form-data. ID dan harga dikirim sebagai string; waktu ISO 8601 UTC.
- Respons sukses dibungkus `data`; daftar memakai `meta` pagination. Respons 204 tidak memiliki body.
- Backend menentukan pemilik, pengirim, reviewer dan role; frontend tidak boleh menetapkannya bebas.
- Reverb dan FCM merupakan usulan. Detail payload, validasi, batas unggahan, keamanan dan pengujian tetap mengacu pada kontrak teknis lengkap.

## 11. Sebelum coding

Review bersama frontend/mobile; tentukan pemilik modul admin; finalisasi OAuth, privasi, akses chat setelah penutupan, status dan retensi data, push notification; validasi ERD/MySQL. Seluruh keputusan yang belum disepakati pada kontrak lengkap tetap terbuka. Panduan ini tidak menggantikan spesifikasi teknis lengkap dan belum diuji pada server.
