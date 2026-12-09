# Metro Store — Data Dictionary v2.0

**Status:** Draft; validasi drawDB dan MySQL ditunda.

**Sumber:** `Metro_Store_ERD_v2.json` | MySQL | 20 tabel | 148 atribut | 32 relasi.

## 1. Konvensi

PK = primary key; FK = foreign key; UQ = unique; AI = auto increment. `—` berarti tidak ditentukan, bukan literal NULL. Nullable PK selalu Tidak. Fungsi atribut adalah interpretasi implementasi. BIGINT mengikuti JSON; gunakan unsigned secara konsisten saat migration.

## 2. Tabel dan atribut

### AUTHENTICATION

#### `users`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `name` | `VARCHAR(100)` | Tidak | — | — | Nama |
| `email` | `VARCHAR(255)` | Tidak | UQ | — | Alamat email akun |
| `password` | `VARCHAR(255)` | Ya | — | — | Hash password lokal |
| `email_verified_at` | `TIMESTAMP` | Ya | — | — | Waktu verifikasi email |
| `remember_token` | `VARCHAR(100)` | Ya | — | — | Token remember me |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |
| `role` | `VARCHAR(20)` | Tidak | — | `student` | Peran student/admin |
| `status` | `VARCHAR(20)` | Tidak | — | `active` | Status record sesuai modul |
| `deactivated_at` | `TIMESTAMP` | Ya | — | — | Waktu penonaktifan akun |

#### `social_accounts`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `user_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `provider` | `VARCHAR(30)` | Tidak | — | — | Penyedia OAuth |
| `provider_user_id` | `VARCHAR(255)` | Tidak | — | — | Identitas eksternal OAuth |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Composite UQ:** `social_accounts_unique_0` (provider, provider_user_id).

**Composite UQ:** `social_accounts_unique_1` (user_id, provider).

### USER MANAGEMENT

#### `faculties`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `name` | `VARCHAR(150)` | Tidak | UQ | — | Nama |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

#### `study_programs`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `faculty_id` | `BIGINT` | Tidak | FK → faculties.id | — | Referensi faculties.id |
| `name` | `VARCHAR(150)` | Tidak | — | — | Nama |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Composite UQ:** `study_programs_unique_0` (faculty_id, name).

#### `student_profiles`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `user_id` | `BIGINT` | Tidak | UQ, FK → users.id | — | Referensi users.id |
| `study_program_id` | `BIGINT` | Tidak | FK → study_programs.id | — | Referensi study_programs.id |
| `nim` | `VARCHAR(30)` | Tidak | UQ | — | Nomor induk mahasiswa |
| `admission_year` | `SMALLINT` | Ya | — | — | Tahun masuk |
| `bio` | `TEXT` | Ya | — | — | Biografi |
| `avatar` | `VARCHAR(255)` | Ya | — | — | Lokasi foto profil |
| `verification_status` | `VARCHAR(20)` | Tidak | — | `pending` | Status verifikasi mahasiswa |
| `verified_at` | `TIMESTAMP` | Ya | — | — | Waktu persetujuan verifikasi |
| `privacy_settings` | `JSON` | Ya | — | — | Preferensi privasi |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

#### `organizations`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `name` | `VARCHAR(150)` | Tidak | UQ | — | Nama |
| `description` | `TEXT` | Ya | — | — | Deskripsi |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

#### `user_organizations`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `user_id` | `BIGINT` | Tidak | PK, FK → users.id | — | Referensi users.id |
| `organization_id` | `BIGINT` | Tidak | PK, FK → organizations.id | — | Referensi organizations.id |
| `position` | `VARCHAR(100)` | Ya | — | — | Jabatan organisasi |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Composite PK:** `(user_id, organization_id)`.

#### `student_verifications`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `student_profile_id` | `BIGINT` | Tidak | FK → student_profiles.id | — | Referensi student_profiles.id |
| `ktm_image_path` | `VARCHAR(255)` | Tidak | — | — | Lokasi KTM di private storage |
| `status` | `VARCHAR(20)` | Tidak | — | `pending` | Status record sesuai modul |
| `reviewed_by` | `BIGINT` | Ya | FK → users.id | — | Referensi users.id |
| `rejection_reason` | `TEXT` | Ya | — | — | Alasan penolakan verifikasi |
| `reviewed_at` | `TIMESTAMP` | Ya | — | — | Waktu peninjauan admin |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

### MARKETPLACE

#### `categories`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `name` | `VARCHAR(100)` | Tidak | — | — | Nama |
| `type` | `VARCHAR(20)` | Tidak | — | — | Jenis kategori atau notifikasi sesuai tabel |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Composite UQ:** `categories_unique_0` (name, type).

#### `listings`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `user_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `category_id` | `BIGINT` | Tidak | FK → categories.id | — | Referensi categories.id |
| `title` | `VARCHAR(150)` | Tidak | — | — | Judul postingan |
| `description` | `TEXT` | Tidak | — | — | Deskripsi |
| `price` | `DECIMAL(15,2)` | Tidak | CHECK `price >= 0` | — | Harga dalam rupiah |
| `condition` | `VARCHAR(30)` | Ya | — | — | Kondisi barang; tidak berlaku untuk jasa |
| `is_negotiable` | `BOOLEAN` | Tidak | — | `true` | Indikator harga dapat dinegosiasikan |
| `status` | `VARCHAR(20)` | Tidak | — | `active` | Status record sesuai modul |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |
| `deleted_at` | `TIMESTAMP` | Ya | — | — | Waktu soft delete |

**Index:** `idx_listing_category_status` (category_id, status), unique=False.

**Index:** `idx_listing_user_status` (user_id, status), unique=False.

**Index:** `idx_listing_status_date` (status, created_at), unique=False.

#### `listing_images`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `listing_id` | `BIGINT` | Tidak | FK → listings.id | — | Referensi listings.id |
| `image_path` | `VARCHAR(255)` | Tidak | — | — | Lokasi gambar listing |
| `sort_order` | `INTEGER` | Tidak | — | `0` | Urutan gambar |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

#### `saved_listings`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `user_id` | `BIGINT` | Tidak | PK, FK → users.id | — | Referensi users.id |
| `listing_id` | `BIGINT` | Tidak | PK, FK → listings.id | — | Referensi listings.id |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |

**Composite PK:** `(user_id, listing_id)`.

### NEED IT

#### `need_requests`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `user_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `category_id` | `BIGINT` | Tidak | FK → categories.id | — | Referensi categories.id |
| `title` | `VARCHAR(150)` | Tidak | — | — | Judul postingan |
| `description` | `TEXT` | Tidak | — | — | Deskripsi |
| `budget` | `DECIMAL(15,2)` | Ya | — | — | Anggaran permintaan |
| `status` | `VARCHAR(20)` | Tidak | — | `open` | Status record sesuai modul |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |
| `deleted_at` | `TIMESTAMP` | Ya | — | — | Waktu soft delete |

**Index:** `idx_need_status_date` (status, created_at), unique=False.

**Index:** `idx_need_user_status` (user_id, status), unique=False.

### CHAT SYSTEM

#### `conversations`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `listing_id` | `BIGINT` | Ya | FK → listings.id | — | Referensi listings.id |
| `need_request_id` | `BIGINT` | Ya | FK → need_requests.id | — | Referensi need_requests.id |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |
| `conversation_key` | `CHAR(64)` | Tidak | UQ | — | Hash identitas pasangan pengguna dan konteks |

#### `conversation_participants`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `conversation_id` | `BIGINT` | Tidak | PK, FK → conversations.id | — | Referensi conversations.id |
| `user_id` | `BIGINT` | Tidak | PK, FK → users.id | — | Referensi users.id |
| `last_read_at` | `TIMESTAMP` | Ya | — | — | Waktu terakhir membaca percakapan |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Composite PK:** `(conversation_id, user_id)`.

#### `messages`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `conversation_id` | `BIGINT` | Tidak | FK → conversations.id | — | Referensi conversations.id |
| `sender_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `message_type` | `VARCHAR(20)` | Tidak | — | `text` | Jenis pesan |
| `body` | `TEXT` | Ya | — | — | Isi pesan |
| `attachment_path` | `VARCHAR(255)` | Ya | — | — | Lokasi lampiran |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Index:** `idx_message_conversation_date` (conversation_id, created_at), unique=False.

### NOTIFICATION

#### `notifications`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `CHAR(36)` | Tidak | PK | — | Identitas record |
| `type` | `VARCHAR(255)` | Tidak | — | — | Jenis kategori atau notifikasi sesuai tabel |
| `notifiable_type` | `VARCHAR(255)` | Tidak | — | — | Tipe model penerima polimorfik |
| `notifiable_id` | `BIGINT` | Tidak | — | — | ID penerima polimorfik |
| `data` | `TEXT` | Tidak | — | — | Payload notifikasi |
| `read_at` | `TIMESTAMP` | Ya | — | — | Waktu notifikasi dibaca |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

**Index:** `idx_notification_notifiable` (notifiable_type, notifiable_id), unique=False.

#### `device_tokens`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `user_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `token` | `TEXT` | Tidak | — | — | Token push perangkat |
| `token_hash` | `CHAR(64)` | Tidak | UQ | — | Hash token untuk deduplikasi |
| `platform` | `VARCHAR(20)` | Tidak | — | — | Platform perangkat |
| `last_used_at` | `TIMESTAMP` | Ya | — | — | Waktu terakhir token digunakan |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

### ADMIN & MODERATION

#### `reports`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `reporter_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `reported_user_id` | `BIGINT` | Ya | FK → users.id | — | Referensi users.id |
| `listing_id` | `BIGINT` | Ya | FK → listings.id | — | Referensi listings.id |
| `need_request_id` | `BIGINT` | Ya | FK → need_requests.id | — | Referensi need_requests.id |
| `reason` | `TEXT` | Tidak | — | — | Alasan laporan atau tindakan |
| `status` | `VARCHAR(20)` | Tidak | — | `pending` | Status record sesuai modul |
| `reviewed_by` | `BIGINT` | Ya | FK → users.id | — | Referensi users.id |
| `reviewed_at` | `TIMESTAMP` | Ya | — | — | Waktu peninjauan admin |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |
| `updated_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembaruan |

#### `moderation_logs`

| Atribut | Tipe | Nullable | Constraint | Default | Fungsi |
|---|---|---|---|---|---|
| `id` | `BIGINT` | Tidak | PK, AI | — | Identitas record |
| `admin_id` | `BIGINT` | Tidak | FK → users.id | — | Referensi users.id |
| `report_id` | `BIGINT` | Ya | FK → reports.id | — | Referensi reports.id |
| `target_user_id` | `BIGINT` | Ya | FK → users.id | — | Referensi users.id |
| `listing_id` | `BIGINT` | Ya | FK → listings.id | — | Referensi listings.id |
| `need_request_id` | `BIGINT` | Ya | FK → need_requests.id | — | Referensi need_requests.id |
| `action` | `VARCHAR(50)` | Tidak | — | — | Jenis tindakan moderasi |
| `reason` | `TEXT` | Tidak | — | — | Alasan laporan atau tindakan |
| `created_at` | `TIMESTAMP` | Tidak | — | — | Waktu pembuatan |

## 3. Relasi

| Child | FK | Parent | Referensi | Kardinalitas | Delete | Update |
|---|---|---|---|---|---|---|
| social_accounts | user_id | users | id | many_to_one | No action | No action |
| study_programs | faculty_id | faculties | id | many_to_one | No action | No action |
| student_profiles | user_id | users | id | one_to_one | No action | No action |
| student_profiles | study_program_id | study_programs | id | many_to_one | No action | No action |
| user_organizations | user_id | users | id | many_to_one | No action | No action |
| user_organizations | organization_id | organizations | id | many_to_one | No action | No action |
| listings | user_id | users | id | many_to_one | No action | No action |
| listings | category_id | categories | id | many_to_one | No action | No action |
| listing_images | listing_id | listings | id | many_to_one | No action | No action |
| saved_listings | user_id | users | id | many_to_one | No action | No action |
| saved_listings | listing_id | listings | id | many_to_one | No action | No action |
| need_requests | user_id | users | id | many_to_one | No action | No action |
| need_requests | category_id | categories | id | many_to_one | No action | No action |
| conversations | listing_id | listings | id | many_to_one | No action | No action |
| conversations | need_request_id | need_requests | id | many_to_one | No action | No action |
| conversation_participants | conversation_id | conversations | id | many_to_one | No action | No action |
| conversation_participants | user_id | users | id | many_to_one | No action | No action |
| messages | conversation_id | conversations | id | many_to_one | No action | No action |
| messages | sender_id | users | id | many_to_one | No action | No action |
| student_verifications | student_profile_id | student_profiles | id | many_to_one | No action | No action |
| student_verifications | reviewed_by | users | id | many_to_one | No action | No action |
| device_tokens | user_id | users | id | many_to_one | No action | No action |
| reports | reporter_id | users | id | many_to_one | No action | No action |
| reports | reported_user_id | users | id | many_to_one | No action | No action |
| reports | listing_id | listings | id | many_to_one | No action | No action |
| reports | need_request_id | need_requests | id | many_to_one | No action | No action |
| reports | reviewed_by | users | id | many_to_one | No action | No action |
| moderation_logs | admin_id | users | id | many_to_one | No action | No action |
| moderation_logs | report_id | reports | id | many_to_one | No action | No action |
| moderation_logs | target_user_id | users | id | many_to_one | No action | No action |
| moderation_logs | listing_id | listings | id | many_to_one | No action | No action |
| moderation_logs | need_request_id | need_requests | id | many_to_one | No action | No action |

## 4. Aturan implementasi berdasarkan keputusan desain

- Satu mahasiswa satu akun; email dan NIM unik; OAuth dihubungkan setelah autentikasi akun yang sudah ada. Jangan auto-link berdasarkan email saja.
- KTM private storage; admin meninjau pengajuan; sinkronkan status profil dan pengajuan dalam transaksi. Batasi akses fitur mahasiswa sesuai status verifikasi.
- Admin sederhana: verifikasi, laporan, moderasi; jangan izinkan pengguna menetapkan role sendiri.
- Harga listing >= 0; maksimal lima gambar, termasuk penambahan gambar secara bersamaan; status active/reserved/completed/inactive.
- Need It direct chat; tidak ada need_offers.
- Percakapan memiliki tepat satu konteks listing atau Need It, dua peserta berbeda, dan conversation_key unik yang dibentuk dari ID peserta terurut dan tipe/ID konteks. Validasi sender sebagai peserta.
- Notifikasi in-app dan push; token_hash unik, token tidak dipublikasikan.
- Deaktivasi mencabut token autentikasi, menyembunyikan profil, menonaktifkan listing dan menutup Need It; pertahankan riwayat sesuai kebijakan retensi.

## 5. Validasi dan keputusan teknis terbuka

- Uji import drawDB dan migration MySQL; dokumen ini tidak membuktikan keduanya berhasil.
- Pastikan composite PK, unique, CHECK dan FK benar-benar dihasilkan oleh migration; evaluasi delete/update policy sebelum produksi.
- Tentukan aturan status laporan/moderasi, target laporan yang valid, akses admin, retensi KTM dan akun, serta pemulihan akun.
- Tentukan kebijakan verifikasi ulang dan perubahan NIM; cegah persetujuan ganda secara transaksional.
- FCM dan Reverb merupakan usulan implementasi, bukan keputusan teknologi final.
- Tabel infrastruktur Laravel (misalnya personal_access_tokens, jobs, password_reset_tokens) tidak termasuk ERD bisnis ini.
- Tidak ada perubahan pada ERD sumber atau GitHub.
