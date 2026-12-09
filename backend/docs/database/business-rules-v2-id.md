# Metro Store — Aturan Bisnis (Business Rules)

**Versi:** 2.0-draft  
**Status:** Keputusan desain disepakati pengguna proyek; detail implementasi masih berupa usulan  
**Ruang lingkup:** Backend REST API untuk klien web dan mobile  
**Referensi:** `../database/data-dictionary.md` (v2.0), `Metro_Store_ERD_v2.json`, dan kebutuhan proyek yang disepakati.

## 1. Ruang lingkup dan konvensi

Metro Store merupakan marketplace bagi mahasiswa Universitas Andalas untuk mengiklankan barang dan jasa, memposting kebutuhan, berkomunikasi, dan bernegosiasi secara langsung. Pembayaran, pengiriman, dan serah terima disepakati di luar pemrosesan transaksi platform. Lelang, keranjang, pembayaran terintegrasi, dan pengiriman terintegrasi berada di luar ruang lingkup.

**Disepakati** berarti keputusan yang disampaikan pengguna proyek; persetujuan seluruh tim belum diverifikasi secara independen. **Usulan** berarti rekomendasi implementasi yang memerlukan persetujuan tim. **Tertunda** berarti keputusan belum final. Kecuali dinyatakan lain, aturan terperinci berikut merupakan usulan.

Backend merupakan lapisan utama penegakan aturan. Menyembunyikan tombol pada klien bukanlah otorisasi. Rule ID merupakan referensi tetap untuk API Contract dan pengujian.

## 2. Authentication (AUTH)

Tabel: `users`, `social_accounts`.

| ID | Aturan | Status |
|---|---|---|
| AUTH-01 | Mendukung login email/password, Google, dan Microsoft. | Disepakati |
| AUTH-02 | Setiap akun memiliki email unik dan ID pengguna internal. Validasi format email dan lakukan normalisasi secara konsisten. | Usulan |
| AUTH-03 | Simpan hanya hash password; registrasi lokal memerlukan password yang valid. Akun khusus OAuth dapat memiliki password NULL. | Usulan |
| AUTH-04 | Verifikasi respons OAuth di server, termasuk pemeriksaan issuer, audience, state dan nonce yang berlaku. Jangan hanya mempercayai identitas dari klien. | Usulan |
| AUTH-05 | Satu mahasiswa memiliki satu akun dengan beberapa metode login terhubung. Pastikan kepemilikan akun melalui autentikasi sebelum linking; identitas provider harus unik dan setiap pengguna hanya memiliki satu identitas per provider. Jangan menghubungkan akun otomatis hanya berdasarkan email. | Ruang lingkup disepakati; kontrol usulan |
| AUTH-06 | Verifikasi email terpisah dari verifikasi mahasiswa; email belum terverifikasi memiliki `email_verified_at` NULL. | Usulan |
| AUTH-07 | Endpoint terlindungi memerlukan autentikasi valid. Logout mencabut sesi atau access token terkait. | Usulan |
| AUTH-08 | Terapkan rate limit pada login, registrasi, reset password dan permintaan verifikasi; jangan mengembalikan password, hash atau token dalam respons profil biasa. | Usulan |
| AUTH-09 | Reset password menggunakan kredensial sekali pakai dengan masa berlaku; pemulihan akun tidak boleh melewati verifikasi kepemilikan. | Usulan |
| AUTH-10 | Ruang lingkup identitas Microsoft (issuer/tenant) dan jenis akun yang diizinkan harus ditentukan sebelum implementasi OAuth. | Tertunda |

## 3. User Management (USR)

Tabel: `faculties`, `study_programs`, `student_profiles`, `organizations`, `user_organizations`, `student_verifications`.

| ID | Aturan | Status |
|---|---|---|
| USR-01 | Keanggotaan marketplace terbatas pada mahasiswa UNAND. | Disepakati |
| USR-02 | Satu profil mahasiswa per pengguna dan satu akun per NIM; simpan NIM sebagai teks. | Disepakati |
| USR-03 | Program studi harus berada di bawah fakultas yang valid. Fakultas ditentukan dari program studi yang dipilih. | Usulan |
| USR-04 | Profil mahasiswa baru dimulai dengan `verification_status=pending`; `verified_at` tetap NULL hingga verifikasi berhasil. | Usulan |
| USR-05 | Hanya admin berwenang yang dapat menyetujui atau menolak pengajuan KTM; pengguna tidak boleh menyetujui pengajuannya sendiri. | Disepakati |
| USR-06 | Hanya mahasiswa aktif dan terverifikasi yang boleh mempublikasikan listing, memposting kebutuhan, atau memulai/mengirim chat. Pengguna belum terverifikasi dapat menyelesaikan onboarding dan verifikasi; kebijakan melihat konten masih tertunda. | Usulan |
| USR-07 | Pengguna boleh mengubah atribut profil miliknya yang diizinkan; perubahan identitas terverifikasi memerlukan verifikasi ulang. | Usulan |
| USR-08 | Validasi pengaturan privasi berdasarkan skema key yang diizinkan. Secara default jangan tampilkan NIM, email atau atribut privat kepada pengguna lain. | Usulan |
| USR-09 | Pengguna dapat bergabung dengan beberapa organisasi; setiap pasangan pengguna-organisasi hanya muncul sekali. Keanggotaan organisasi bukan bukti status mahasiswa. | Usulan |
| USR-10 | Validasi unggahan avatar dan batasi perubahan kepada pemilik atau layanan berwenang. | Usulan |
| USR-11 | Mahasiswa mengunggah KTM ke private storage untuk ditinjau admin. Jadwal verifikasi ulang dan retensi dokumen masih tertunda. | Ruang lingkup disepakati |

## 4. Marketplace (MKT)

Tabel: `categories`, `listings`, `listing_images`, `saved_listings`.

| ID | Aturan | Status |
|---|---|---|
| MKT-01 | Listing mendukung barang dan jasa; tidak ada fitur lelang. | Disepakati |
| MKT-02 | Setiap listing memiliki satu pemilik dan satu kategori valid. Tentukan pemilik dari identitas terautentikasi, bukan request body. | Usulan |
| MKT-03 | Judul, deskripsi dan harga dalam IDR yang tidak negatif wajib diisi; Rp0 diperbolehkan. | Disepakati |
| MKT-04 | Kondisi berlaku untuk barang; listing jasa boleh memiliki kondisi NULL. Nilai kondisi yang diizinkan memerlukan kesepakatan. | Usulan |
| MKT-05 | Hanya pemilik yang boleh mengubah, mencadangkan, menyelesaikan atau menghapus listing; admin berwenang dapat memoderasi konten. | Ruang lingkup disepakati; kontrol usulan |
| MKT-06 | Listing baru berstatus `active`; siklus status usulan dijelaskan di bawah. | Usulan |
| MKT-07 | Penelusuran publik secara default menampilkan listing aktif yang tidak dihapus; akses langsung ke status lain mengikuti kebijakan otorisasi. | Usulan |
| MKT-08 | Penghapusan listing menggunakan soft delete; pertahankan referensi yang diperlukan percakapan yang sudah ada. | Usulan |
| MKT-09 | Maksimal lima gambar per listing, termasuk penambahan bersamaan; validasi isi dan ukuran file serta urutkan berdasarkan sort_order dengan pemecah urutan yang stabil. | Batas disepakati; kontrol usulan |
| MKT-10 | Pengguna dapat menyimpan satu listing sekali; membatalkan penyimpanan hanya menghapus bookmark, bukan listing. | Usulan |
| MKT-11 | Pencarian, filter kategori, pengurutan dan pagination harus menggunakan parameter tervalidasi. | Usulan |
| MKT-12 | Negosiasi, pembayaran dan serah terima disepakati langsung melalui chat; status selesai dikelola pengguna dan bukan bukti pembayaran. | Disepakati |

### Usulan siklus status listing

| Status saat ini | Status berikutnya yang diizinkan | Aktor |
|---|---|---|
| active | reserved, completed, inactive | Pemilik |
| reserved | active, completed, inactive | Pemilik |
| inactive | active | Pemilik |
| completed | Tidak ada secara default | — |

Soft delete terpisah dari status. Membuka kembali listing completed dan mengedit listing reserved memerlukan persetujuan tim.

## 5. Need It (NEED)

Tabel: `need_requests`.

| ID | Aturan | Status |
|---|---|---|
| NEED-01 | Mahasiswa dapat mempublikasikan permintaan barang atau jasa yang dibutuhkan. | Disepakati |
| NEED-02 | Setiap permintaan memiliki satu pemilik terautentikasi dan satu kategori valid; judul dan deskripsi wajib. Budget boleh NULL; jika diisi, nilainya tidak boleh negatif. | Usulan |
| NEED-03 | Permintaan baru berstatus `open`. Hanya pemilik boleh mengubahnya menjadi `fulfilled` atau `closed`; pembukaan kembali memerlukan kesepakatan. | Usulan |
| NEED-04 | Hanya permintaan open yang tidak dihapus dapat menerima percakapan baru berdasarkan konteks. | Usulan |
| NEED-05 | Pemilik tidak boleh memulai percakapan dengan dirinya sendiri. | Usulan |
| NEED-06 | Respons dilakukan langsung melalui chat; tidak ada penawaran formal atau alur accept/reject. | Disepakati |
| NEED-07 | Negosiasi dan kesepakatan berlangsung melalui chat; pemilik memperbarui status permintaan secara manual. | Usulan |
| NEED-08 | Penghapusan permintaan menggunakan soft delete dan mencegah percakapan baru; riwayat chat mengikuti kebijakan retensi. | Usulan |
| NEED-09 | Tidak ada tabel need_offers atau endpoint penawaran pada v2.0. | Disepakati |

## 6. Chat System (CHAT)

Tabel: `conversations`, `conversation_participants`, `messages`.

| ID | Aturan | Status |
|---|---|---|
| CHAT-01 | Mendukung pesan real-time antarpartisipan marketplace. | Disepakati |
| CHAT-02 | Desain awal menggunakan percakapan privat dua orang. Percakapan merujuk tepat satu listing atau permintaan Need It; chat umum dan grup tidak termasuk kecuali disetujui. | Usulan |
| CHAT-03 | Pengguna yang memulai percakapan dan pemilik konten harus berbeda. Buat record percakapan dan partisipan secara atomik. | Usulan |
| CHAT-04 | Gunakan kembali satu percakapan untuk setiap pasangan partisipan tanpa memperhatikan urutan dan konteks yang sama. Buat conversation_key kanonik dan tegakkan keunikan melalui transaksi pembuatan. | Ruang lingkup disepakati; kontrol usulan |
| CHAT-05 | Hanya partisipan boleh membaca dan mengirim pesan, berlangganan kanal real-time privat, atau mengakses lampiran. | Usulan |
| CHAT-06 | Tentukan `sender_id` dari pengguna terautentikasi; verifikasi keanggotaan sebelum insert. | Usulan |
| CHAT-07 | `message_type=text` memerlukan body yang tidak kosong; `image` memerlukan lampiran tervalidasi dengan caption opsional. Tolak tipe yang tidak didukung. | Usulan |
| CHAT-08 | Simpan pesan sebelum broadcasting; gunakan urutan stabil berdasarkan waktu pembuatan dan ID serta pagination riwayat. | Usulan |
| CHAT-09 | Status baca berlaku per partisipan. `last_read_at` awalnya NULL dan tidak boleh mundur. Tanda baca tepat per pesan tidak dijamin skema saat ini. | Usulan |
| CHAT-10 | Penutupan listing/permintaan secara default mencegah percakapan baru berdasarkan konteks; akses percakapan lama mengikuti kebijakan retensi yang disetujui. | Usulan |
| CHAT-11 | Pengeditan, penghapusan pesan, blocking dan detail retensi masih tertunda; laporan saat ini menargetkan pengguna, listing atau permintaan Need It, bukan pesan individual. | Tertunda |

## 7. Notification System (NTF)

Tabel: `notifications`, `device_tokens`.

| ID | Aturan | Status |
|---|---|---|
| NTF-01 | Notifikasi dimiliki penerima yang dituju; hanya penerima tersebut boleh membaca atau menandainya sebagai dibaca. | Usulan |
| NTF-02 | Notifikasi baru memiliki `read_at` NULL; menandai dibaca menetapkan timestamp dan bersifat idempoten. | Usulan |
| NTF-03 | Buat notifikasi setelah event berhasil di-commit, termasuk pesan baru dan hasil verifikasi; daftar event yang tepat masih berupa usulan. | Usulan |
| NTF-04 | Payload notifikasi hanya berisi data yang diperlukan dan tidak boleh mengekspos kredensial privat atau detail profil sensitif. | Usulan |
| NTF-05 | Jumlah belum dibaca hanya mencakup notifikasi milik penerima dengan `read_at` NULL. | Usulan |
| NTF-06 | Gunakan UUID dan atribut penerima polimorfik yang kompatibel dengan Laravel; validasi tipe dan keberadaan penerima pada logika aplikasi. | Usulan |
| NTF-07 | Mendukung notifikasi in-app dan push. Provider, preferensi, deduplikasi dan retensi masih tertunda. | Ruang lingkup disepakati |

## 8. Aturan umum backend (SYS)

| ID | Aturan |
|---|---|
| SYS-01 | Validasi setiap request di server; tegakkan kepemilikan dan otorisasi pada setiap resource terlindungi. |
| SYS-02 | Gunakan constraint database untuk keunikan dan integritas referensial; gunakan transaksi untuk operasi beberapa record dan perubahan yang rentan race condition. |
| SYS-03 | Kembalikan error JSON konsisten; usulan pemetaan HTTP: 401 belum terautentikasi, 403 dilarang, 404 tidak ditemukan atau sengaja disembunyikan, 409 konflik status, 422 error validasi, 429 rate limit. |
| SYS-04 | Simpan timestamp secara konsisten (UTC direkomendasikan); konversi ke waktu lokal pada klien. |
| SYS-05 | Simpan file unggahan di luar lokasi yang dapat mengeksekusi file, validasi isi sebenarnya dan tegakkan kontrol akses file privat. |
| SYS-06 | Jauhkan kredensial dan OAuth secret dari Git; gunakan konfigurasi environment dan HTTPS pada lingkungan deployment. |
| SYS-07 | Jangan melakukan cascade delete pengguna, percakapan atau pesan tanpa kebijakan penghapusan dan retensi yang disetujui. |
| SYS-08 | Jangan menambah endpoint pembayaran, pengiriman, lelang atau keranjang tanpa persetujuan perubahan ruang lingkup. |

## 9. Aturan tambahan v2.0

| ID | Aturan | Status |
|---|---|---|
| USR-12 | File KTM bersifat privat; hanya mahasiswa pengaju dan peninjau berwenang yang boleh mengaksesnya sesuai kebijakan retensi. Jangan mengekspos storage path secara publik. | Usulan |
| USR-13 | Tinjau pengajuan pending secara atomik; sinkronkan status verifikasi profil, verified_at dan atribut peninjauan pengajuan. Tolak peninjauan yang bersaing. | Usulan |
| USR-14 | Mahasiswa yang ditolak boleh mengajukan ulang; simpan riwayat peninjauan hanya sesuai kebutuhan kebijakan. | Usulan |
| AUTH-11 | Penonaktifan menyembunyikan profil, menonaktifkan listing dan menutup kebutuhan open; pertahankan riwayat yang diperlukan sesuai kebijakan retensi. | Ruang lingkup disepakati; transisi usulan |
| AUTH-12 | Tolak login dan request terlindungi untuk akun suspended/deactivated; cabut sesi dan access token serta hentikan pengiriman push. | Usulan |
| AUTH-13 | Melepas provider tidak boleh menghilangkan metode login terakhir yang dapat digunakan; wajibkan autentikasi terbaru. | Usulan |
| NTF-08 | Daftarkan device token untuk pengguna terautentikasi; hitung token_hash di server dan tegakkan keunikan. Tangani perpindahan kepemilikan perangkat secara aman; hapus token tidak valid. | Usulan |
| NTF-09 | Kegagalan pengiriman push tidak boleh membatalkan pesan atau keputusan verifikasi yang telah di-commit. Hindari payload sensitif pada layar terkunci. | Usulan |

## 10. Admin & Moderation (ADM)

Tabel: `reports`, `moderation_logs`; role dan status pada `users`.

| ID | Aturan | Status |
|---|---|---|
| ADM-01 | Sediakan fungsi admin sederhana untuk verifikasi KTM, laporan dan moderasi. | Disepakati |
| ADM-02 | Hanya admin berwenang boleh mengakses endpoint admin; registrasi publik selalu membuat role student. | Usulan |
| ADM-03 | Laporan dimiliki pelapor terautentikasi dan menargetkan tepat satu pengguna, listing atau permintaan Need It. Validasi keberadaan target dan alasan. | Usulan |
| ADM-04 | Laporan dimulai dengan status pending; status akhir usulan adalah resolved dan dismissed. Hanya admin meninjau laporan. | Usulan |
| ADM-05 | Admin dapat melakukan suspend akun, menonaktifkan listing dan menutup kebutuhan dengan alasan terdokumentasi. Detail izin pemulihan masih tertunda. | Usulan |
| ADM-06 | Catat setiap tindakan moderasi dengan ID admin, target, alasan dan ID laporan opsional; tulis log dan perubahan status dalam satu transaksi. | Usulan |
| ADM-07 | Moderation log hanya dapat ditambahkan melalui endpoint aplikasi normal, bukan diubah atau dihapus; batasi akses kepada admin berwenang. | Usulan |
| ADM-08 | Peninjau tidak boleh menyetujui verifikasi mahasiswanya sendiri atau memberikan role lebih tinggi kepada dirinya sendiri. | Usulan |

## 11. Keputusan dan detail implementasi yang tersisa

Delapan keputusan ruang lingkup telah dicatat: verifikasi KTM/admin; satu mahasiswa/satu akun/beberapa metode login; admin sederhana; Rp0 dan lima gambar; chat langsung Need It; chat unik berdasarkan pasangan/konteks; notifikasi in-app dan push; penonaktifan dan retensi. Keputusan autentikasi terakhir menggantikan pilihan akun terpisah sebelumnya.

| Detail terbuka | Usulan penanggung jawab |
|---|---|
| Ruang lingkup identitas Microsoft tenant/issuer; alur pemulihan dan linking | Backend A |
| Retensi KTM, verifikasi ulang, izin melihat konten, perubahan identitas | Backend A + tim |
| Penyediaan akun admin, daftar status laporan, pemulihan dan banding | Tim |
| Nilai kondisi barang, batas unggahan, kasus khusus siklus listing | Backend A + UI/UX |
| Chat lama setelah konteks ditutup, edit/delete/block, makna status baca | Backend B |
| Provider push (FCM diusulkan), siklus perangkat, daftar event | Backend B + mobile |
| Pemulihan akun, penghapusan permanen, privasi dan periode retensi | Tim |
| Penanggung jawab modul admin | Tim (belum ditentukan) |

## 12. Penyelarasan skema sebelum migration

- Gunakan ERD v2.0 dan Data Dictionary v2.0: 20 tabel bisnis, 148 atribut, 32 relasi. Tabel infrastruktur Laravel terpisah.
- Periksa timestamp nullable, composite key, konsistensi unsigned PK/FK dan constraint MySQL sebenarnya. Seluruh aksi FK saat ini No action; tinjau kebijakan penghapusan.
- Tegakkan tepat satu konteks percakapan, tepat dua partisipan, conversation_key kanonik yang unik, keanggotaan pengirim valid, dan tepat satu target laporan. Aturan lintas record ini memerlukan logika aplikasi dan transaksi selain constraint database yang memungkinkan.
- Pertahankan keunikan email, NIM, identitas provider dan device token hash. Namespace identitas Microsoft mungkin memerlukan penyempurnaan skema.
- Tegakkan harga tidak negatif dan batas lima gambar, termasuk unggahan bersamaan.
- Jangan membuat migration need_offers atau endpoint penawaran.

## 13. Pengujian penerimaan minimum (Acceptance Tests)

| Pengujian | Hasil yang diharapkan | Aturan |
|---|---|---|
| Email atau NIM duplikat | Tolak duplikasi | AUTH-02, USR-02 |
| Hubungkan Google/Microsoft ke akun terautentikasi | User ID sama; tidak ada profil baru | AUTH-05 |
| Hubungkan identitas milik pengguna lain | Tolak | AUTH-05 |
| Lepas metode login terakhir yang dapat digunakan | Tolak | AUTH-13 |
| Mahasiswa menyetujui KTM sendiri | Tolak | USR-05 |
| Akses KTM tanpa izin | Tolak | USR-12 |
| Peninjauan bersamaan pada pengajuan yang sama | Satu peninjauan berhasil | USR-13 |
| Mahasiswa belum terverifikasi mempublikasikan konten | Tolak berdasarkan kebijakan usulan | USR-06 |
| Harga listing Rp0 / negatif | Terima / tolak | MKT-03 |
| Gambar listing keenam, termasuk unggahan bersamaan | Tolak kelebihan | MKT-09 |
| Edit listing mahasiswa lain | Tolak | MKT-05 |
| Simpan listing dua kali | Satu bookmark | MKT-10 |
| Mulai chat pada kebutuhan tertutup | Tolak berdasarkan kebijakan usulan | NEED-04 |
| Pembuatan chat bersamaan, pasangan/konteks sama | Satu percakapan | CHAT-04 |
| Pasangan sama, konteks berbeda | Percakapan terpisah | CHAT-04 |
| Nonpartisipan membaca atau mengirim pesan | Tolak | CHAT-05 |
| Pesan teks kosong | Tolak | CHAT-07 |
| Baca notifikasi pengguna lain | Tolak | NTF-01 |
| Tandai notifikasi sendiri dibaca dua kali | Idempoten | NTF-02 |
| Push gagal setelah commit pesan | Pesan tetap tersimpan | NTF-09 |
| Mahasiswa memanggil endpoint admin | Tolak | ADM-02 |
| Laporan tanpa target atau dengan beberapa target | Tolak | ADM-03 |
| Tindakan moderasi berhasil | Status dan audit log di-commit bersama | ADM-06 |
| Akun nonaktif menggunakan token lama | Tolak; profil tersembunyi | AUTH-11–12 |

## 14. Peninjauan dan langkah berikutnya

- [ ] Backend A meninjau Authentication, User Management dan Marketplace.
- [ ] Backend B meninjau Need It, Chat dan Notification.
- [ ] Tim menentukan penanggung jawab Admin & Moderation dan meninjau kebijakan tersisa.
- [ ] Validasi impor ERD dan migration MySQL; selaraskan perbedaan.
- [ ] Perbarui System Workflow v2.0 dan turunkan API Contract menggunakan Rule ID yang tetap.

Draft ini merevisi Business Rules awal berdasarkan keputusan yang disepakati dan Data Dictionary v2.0. Kontrol usulan bukan detail implementasi yang telah disetujui tim. Tidak ada perubahan kode, database atau GitHub yang dilakukan; pengujian merupakan spesifikasi, bukan hasil eksekusi.
