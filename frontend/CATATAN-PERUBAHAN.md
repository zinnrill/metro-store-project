# Catatan Perubahan — Web Metro Store

Dasar: folder `frontend` dari repo `metro-store-project` (React 19, Vite, Tailwind). Kode ditulis ulang agar
sama dengan **database/API backend** dan **aturan aplikasi mobile**.

## 1. Permintaan yang dikerjakan

| Permintaan | Hasil |
| --- | --- |
| Masih ada scan wajah | **Dihapus.** Pendaftaran kini 4 tahap: Identitas (nama, NIM, email mahasiswa, foto KTM, password), Fakultas dan program studi, Organisasi dan pengalaman, Konfirmasi dengan persetujuan Syarat dan Ketentuan. Tidak ada kamera atau pemindaian. Tombol Google dan Microsoft hanya simulasi (pemberitahuan), seperti di mobile. |
| Tombol keluar tidak di dalam Profil | **Dipindah ke halaman Profil.** Tidak ada lagi di Navbar maupun Beranda. |
| Belum terhubung ke database yang sama | **Semua alur memakai API Laravel yang sama dengan mobile**, tanpa data tiruan dan tanpa cadangan lokal. Rinciannya di bagian 2. |
| Dan lain-lain | Daftar temuan dan perbaikan di bagian 3. |

## 2. Fitur dan endpoint yang dipakai

| Fitur di web | Endpoint |
| --- | --- |
| Daftar (multipart, termasuk foto KTM, password, waktu persetujuan S&K) | `POST /register`, `GET /faculties`, `GET /organizations` |
| Login, Keluar | `POST /login`, `POST /logout` |
| Profil dan Edit Profil | `GET /me`, `PUT /me` |
| Kategori iklan dan kebutuhan | `GET /categories` |
| Iklan MARKET (daftar, pasang dengan foto, hapus milik sendiri) | `GET /listings`, `GET /me/listings`, `POST /listings`, `DELETE /listings/{id}` |
| Kebutuhan NEED (daftar, pasang, hapus milik sendiri) | `GET /need-requests`, `GET /me/need-requests`, `POST /need-requests`, `DELETE /need-requests/{id}` |
| Chat | `GET` dan `POST /conversations`, `GET` dan `POST /conversations/{id}/messages`, `POST /conversations/{id}/read` |
| Tawaran | `POST /conversations/{id}/offers`, `POST /offers/{id}/accept`, `POST /offers/{id}/reject` (memakai **id penawaran**, bukan id pesan) |
| Usulan COD | `POST /conversations/{id}/cod-proposals`, `POST /cod-proposals/{id}/approve`, `POST /cod-proposals/{id}/reject` |
| Kalender COD | `GET /me/cod-schedules?month=YYYY-MM` |

**Favorit dan notifikasi disimpan lokal di browser per akun**, sama seperti di mobile (keduanya di luar 32 endpoint
yang disepakati).

## 3. Temuan dan perbaikan ("dan lain-lain")

- Data tiruan (`src/data/mockData.js` dan `imageOverrides.js`) dan daftar pengguna lokal di browser dihapus.
  Semua data berasal dari server.
- Login memakai **email dan password** ke server. Isian nama/NIM dan tombol akun demo (password terisi otomatis)
  dihapus.
- Pendaftaran sekarang benar-benar membuat akun di server (sebelumnya hanya disimpan di browser), lengkap dengan foto KTM
  (JPG/PNG, maks. 5 MB), NIM, fakultas, program studi, organisasi, pengalaman, catatan, dan persetujuan S&K.
  Organisasi yang diketik sendiri ("Lainnya") disimpan sebagai pengalaman `Organisasi lain: ...` karena server
  hanya mengenal organisasi dari daftarnya.
- Fakultas, program studi, organisasi, dan kategori diambil dari server.
- Pasang Iklan: tombol **Pasang Iklan** membuka pilihan **MARKET** (jual barang atau jasa) atau **NEED** (cari barang
  atau jasa), seperti di mobile. Validasi sama dengan mobile (foto wajib untuk barang, tenggat wajib untuk kebutuhan,
  jenis jasa, durasi, tanggal dibutuhkan). Foto diunggah ke server dan pratinjau ditampilkan.
- Tawaran, penerimaan, penolakan, dan "Harga Pas" memakai id penawaran dari server. Tombol Terima/Tolak hanya muncul
  pada tawaran **lawan** yang masih menunggu. Percakapan yang sudah ditutup menampilkan "Transaksi selesai.
  Percakapan ini sudah ditutup." dan tidak bisa dibalas lagi.
- Status **TERJUAL** (iklan) dan **Terpenuhi** (kebutuhan) hanya berubah oleh server, setelah harga **dan** COD
  disetujui. Tombol Tawar menjadi nonaktif pada iklan terjual.
- Kebutuhan yang sudah Terpenuhi tetap terlihat oleh pemiliknya di Profil, karena web kini memuat juga daftar milik
  sendiri (`/me/listings`, `/me/need-requests`), sama seperti mobile.
- Kalender COD memuat jadwal dari server per bulan (zona waktu WIB) dan tombol "Buka Chat" membuka percakapan yang tepat.
- Notifikasi dibuat lokal dari pesan baru server (judul dan isi sama dengan mobile). Pesan, tawaran, dan usulan COD dari
  lawan tidak dinotifikasikan bila percakapannya sedang dibuka. Chat disegarkan tiap 5 detik saat halaman chat dibuka, daftar iklan tiap 30 detik.
- Beranda menampilkan rekomendasi dari iklan nyata, bukan daftar tetap.
- Sesi berakhir (401) mengembalikan ke Login dengan pesan "Sesi berakhir. Masuk lagi untuk melanjutkan." Halaman
  detail dan chat punya alamat sendiri (`#/product-detail/ID`) sehingga muat ulang dan tombol Back/Forward berfungsi.
- Bug hooks di `NeedDetailPage` diperbaiki. Lint: dari 2 error dan 9 peringatan menjadi **0 temuan**.
- Dependensi yang tidak dipakai dibuang (`axios`, `lucide-react`, `react-router`).
- `vite.config.js` memakai `base: './'` dan `public/config.json` menyimpan alamat API, jadi hasil build bisa
  ditaruh di hosting mana pun dan alamat server bisa diganti tanpa build ulang.
- `.gitignore` kini mengecualikan `.env` dan `.env.*` (kecuali `.env.example`). Berkas `.env` lama tidak ikut zip ini.
- Kode sudah dipindai: tidak ada lelang, pembayaran online, tombol "COD Selesai/Belum Selesai", "Konfirmasi
  Pembayaran", bukti serah terima, tab GIVE, atau scan wajah. Yang tersisa hanya kalimat penjelas seperti "Tanpa
  pembayaran online", sama dengan teks di mobile.

## 4. Perbedaan yang **sengaja** berbeda dari mobile

1. **Tanggal dan waktu COD**: di web memakai input tanggal dan jam bawaan browser (bisa diketik atau dipilih),
   terisi otomatis besok pukul 14:00. Mobile sengaja berbeda.
2. **Tombol Pasang Iklan**: di web bertuliskan "Pasang Iklan". Di mobile hanya tanda +.
3. **Desktop saja**: tampilan ponsel belum dikerjakan dan belum diuji.
4. **Hapus iklan/kebutuhan sendiri**: web punya tombol "Hapus Iklan" dan "Hapus Permintaan" (dengan konfirmasi).
   Mobile belum punya tampilannya, endpoint-nya sudah ada.

## 5. Bukti pengujian

Diuji di **browser Chrome asli (headless)** terhadap **salinan lokal backend dari repo** dengan database kosong yang
diisi seeder (bukan server atau tunnel tim). Dua pengguna dijalankan di dua browser terpisah.

| Skenario | Hasil |
| --- | --- |
| Daftar (tanpa scan wajah, KTM wajib dan >5 MB ditolak, S&K), login, salah password, Profil dan Edit Profil, Keluar di Profil, sesi bertahan setelah muat ulang | 25 dari 25 |
| Pasang iklan barang/jasa dan kebutuhan barang/jasa (pesan validasi, foto >5 MB ditolak, foto tampil dari server) | 20 dari 20 |
| Detail iklan, favorit, chat, tawar, terima, usulan COD ditolak lalu disetujui, TERJUAL, percakapan ditutup, kalender dua sisi, notifikasi | 41 dari 41 |
| Notifikasi pengguna di luar chat, tandai dibaca, Harga Pas dua sisi, alur NEED sampai Terpenuhi | 23 dari 23 |
| Hapus iklan/kebutuhan, tautan langsung (iklan, kebutuhan, chat) dan muat ulang, Back/Forward, sesi dicabut server | 24 dari 24 |
| `npm run lint` | tanpa temuan |
| `npm run build` | berhasil |

**Belum teruji / batasan jujur:**

- Belum dicoba terhadap server dan tunnel milik tim (hanya salinan lokal dari kode backend di repo).
- Tampilan ponsel dan browser selain Chrome belum diuji.
- Peta di jendela COD memuat OpenStreetMap, sehingga butuh internet saat dipakai.
- Skenario hanya mencakup alur yang ditulis di atas, bukan seluruh kemungkinan kombinasi.

## 6. Untuk tim backend

- Butuh **alamat HTTPS permanen** bila web dijadikan situs yang terus hidup (alamat tunnel berubah setiap restart).
- Modul **favorit** dan **notifikasi** sudah ada di backend tetapi di luar 32 endpoint, jadi web (dan mobile)
  menyimpannya lokal. Bila ingin dipakai, perlu kontraknya.
- Pastikan `APP_URL` benar agar `photo_url` bisa dibuka dari luar. Web mengganti asal alamat foto ke alamat API
  sebagai pengaman.
- Server publik: `APP_DEBUG=false`, dan batasi CORS (`allowed_origins`) ke alamat situs bila sudah tetap.
- Data seeder tidak punya foto, jadi web menampilkan gambar bawaan berdasarkan judul dan kategori.
- Pesan validasi 422 berbahasa Inggris. Web menerjemahkan sebagian, sisanya tampil apa adanya.
