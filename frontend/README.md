# Metro Store — Web (frontend)

Marketplace mahasiswa Universitas Andalas.

- **MARKET**: jual beli barang dan jasa.
- **NEED**: pasar terbalik, pemohon mencari barang atau jasa dan penjual yang datang menawar.
- Harga disepakati lewat chat, lalu bertemu lewat **COD** di kampus. Tanpa pembayaran online.

Web ini memakai **API Laravel dan database yang sama dengan aplikasi mobile**. Akun, iklan, kebutuhan, chat,
tawaran, dan jadwal COD yang dibuat di web muncul di mobile, dan sebaliknya.

> Tampilan difokuskan untuk **desktop**. Tampilan ponsel belum dikerjakan (disengaja, lihat `CATATAN-PERUBAHAN.md`).

## Teknologi

React 19, Vite 8, Tailwind CSS 4, oxlint. Tanpa library routing atau HTTP tambahan:
halaman memakai hash (`#/marketplace`) dan permintaan ke server memakai `fetch`.

## Menjalankan di komputer

Prasyarat: Node.js 20 ke atas (diuji dengan Node 22) dan npm.

1. Pasang paket:

   ```
   npm ci
   ```

2. Isi alamat API (pilih salah satu cara):

   - Ubah `public/config.json`:

     ```json
     { "apiBaseUrl": "https://alamat-server-kamu/api" }
     ```

   - Atau buat file `.env.local` berisi `VITE_API_BASE_URL=https://alamat-server-kamu/api`
     (contoh ada di `.env.example`).

   Alamat harus berakhiran `/api`. Bila hanya ditulis `https://xxxx.trycloudflare.com`, akhiran `/api`
   ditambahkan otomatis. Bila keduanya kosong, web memakai `http://127.0.0.1:8000/api`
   (backend lokal dari `php artisan serve`).

3. Jalankan:

   ```
   npm run dev
   ```

   Buka alamat yang tampil di terminal (biasanya http://localhost:5173).

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run lint` | Memeriksa kode dengan oxlint (harus bersih) |
| `npm run build` | Membuat folder `dist/` siap di-hosting |
| `npm run preview` | Mencoba hasil build di komputer |

## Alamat server setelah build

`dist/config.json` dibaca saat halaman dibuka, jadi alamat server bisa diganti **tanpa build ulang**:
buka `dist/config.json`, ubah `apiBaseUrl`, simpan, lalu unggah ulang folder `dist`.

Bila server memakai HTTPS (contohnya tunnel Cloudflare), situs web juga harus HTTPS. Hosting seperti
Netlify, Vercel, Cloudflare Pages, dan GitHub Pages sudah HTTPS.

Langkah menjadikannya situs web ada di `PANDUAN-JADIKAN-WEB.md`.

## Alur yang tersedia

| Halaman | Isi |
| --- | --- |
| Landing, Login, Daftar | Login email dan password. Daftar 4 tahap (identitas dan foto KTM, fakultas, organisasi, konfirmasi dengan Syarat dan Ketentuan). Tombol Google dan Microsoft hanya simulasi. |
| Beranda | Rekomendasi dari data server, pencarian, jalan pintas. |
| Marketplace dan detail iklan | Cari dan saring iklan, simpan favorit, chat penjual, tawar. |
| Need It dan detail kebutuhan | Hubungi pemohon, beri penawaran. |
| Pasang Iklan | Pilih MARKET (jual barang atau jasa) atau NEED (cari barang atau jasa). Foto diunggah ke server. |
| Chat | Pesan teks, tawaran (Terima, Tolak, Tawar Lagi, Harga Pas), usulan COD (Setuju, Ajukan alternatif, Tolak). |
| Kalender COD | Jadwal COD yang sudah disetujui, diambil dari server per bulan. |
| Notifikasi | Chat, tawaran, usulan COD, harga disepakati, jadwal COD disepakati. |
| Profil | Data akun, edit profil, iklan dan kebutuhan saya, favorit, **tombol Keluar**. |

Aturan transaksi sama dengan mobile dan **dijaga server**: status iklan menjadi TERJUAL (kebutuhan menjadi
Terpenuhi) hanya setelah harga **dan** tempat serta waktu COD sama-sama disetujui. Tawaran hanya berupa uang.
Tawar-menawar barter atau sertifikat hanya lewat obrolan chat.

Favorit dan notifikasi disimpan di browser per akun (`localStorage`), sama seperti di aplikasi mobile.

## Struktur folder

```
src/
  api/          klien HTTP dan pemetaan data server -> tampilan
    client.js   fetch, token Bearer, pesan error, penanganan 401
    auth.js, reference.js, listings.js, needs.js, chat.js, mappers.js
  components/   Navbar, ListingCard, OfferModal, CodModal, PostPicker, ...
  pages/        satu berkas per halaman
  lib/          format rupiah/tanggal (WIB), gambar bawaan, rute hash, penyimpanan lokal
  config.js     alamat API (config.json, .env, atau bawaan)
  App.jsx       keadaan global, polling chat (5 detik saat chat dibuka), pemuatan data (30 detik)
public/
  config.json   alamat API untuk hasil build
  images/       logo dan gambar bawaan untuk iklan tanpa foto
```

## Rahasia dan keamanan

- Jangan simpan `.env` atau alamat server pribadi di Git. `.gitignore` sudah mengecualikan `.env` dan `.env.*`
  (kecuali `.env.example`).
- Token login disimpan di `localStorage` browser dan dikirim sebagai `Authorization: Bearer`.
- Bila server menolak token (401), web kembali ke layar login dengan pesan "Sesi berakhir".
