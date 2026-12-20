# Menjadikan Metro Store Web sebagai situs yang bisa dibuka siapa pun

Hasil build (`dist/`) hanya berisi berkas statis, jadi tidak perlu server khusus untuk webnya.
Halaman memakai hash (`#/marketplace`), jadi hosting tidak butuh aturan pengalihan (rewrite).

Ada **dua bagian yang harus online**:

1. **Situs web**: folder `dist`, ditaruh di hosting statis (langkah di bawah).
2. **Server API (backend Laravel)**: harus punya alamat **HTTPS yang stabil**.
   Alamat tunnel Cloudflare "quick tunnel" (`...trycloudflare.com`) berubah setiap tunnel dimatikan lalu dinyalakan,
   dan hanya hidup selama komputer pembuatnya menyala. Cocok untuk demo singkat. Untuk situs yang terus hidup,
   backend perlu ditaruh di hosting (tanyakan ke tim backend).

## Langkah 1. Isi alamat API

Alamat harus berakhiran `/api`, misalnya `https://alamat-server-kamu/api`.

Sebelum build, ubah `public/config.json`:

```json
{ "apiBaseUrl": "https://alamat-server-kamu/api" }
```

Sesudah build, alamat bisa diganti kapan saja lewat `dist/config.json` tanpa build ulang.

## Langkah 2. Build

```
npm ci
```

```
npm run build
```

Hasilnya folder `dist/` (sekitar 6 MB).

Coba dulu di komputer sebelum diunggah:

```
npm run preview
```

## Langkah 3. Unggah `dist` (pilih salah satu)

### A. Netlify Drop (paling cepat)

1. Buka https://app.netlify.com/drop
2. Seret folder `dist` (atau zip-nya) ke area unggah.
3. Salin alamat `https://....netlify.app` yang diberikan.
4. Tanpa akun pun bisa dicoba. Daftar dan klaim situsnya bila ingin dipertahankan.
5. Untuk memperbarui: seret `dist` yang baru ke halaman Deploys proyek itu di dashboard Netlify.

### B. Vercel Drop

Buka https://vercel.com/drop, seret folder `dist` atau zip-nya, pilih nama proyek, lalu klik Deploy.

### C. Cloudflare Pages (Direct Upload)

Di dashboard Cloudflare, buat proyek Pages dengan opsi unggah langsung (Direct Upload), lalu seret `dist`
atau zip-nya. Catatan: proyek Direct Upload tidak bisa dipindah ke Git di kemudian hari.

### D. GitHub Pages (otomatis dari repo)

Cocok bila ingin situs ikut diperbarui setiap `git push`. Karena `vite.config.js` memakai `base: './'`,
tidak ada pengaturan base tambahan.

1. Di GitHub: Settings, Pages, Source diisi **GitHub Actions**.
2. Buat workflow di **root repo** (bukan di dalam `frontend/`), `.github/workflows/web-pages.yml`.
   Pakai contoh resmi di https://vite.dev/guide/static-deploy (bagian GitHub Pages), lalu ubah tiga hal:
   - setiap langkah `npm ci` dan `npm run build` diberi `working-directory: frontend`,
   - `cache-dependency-path` diarahkan ke `frontend/package-lock.json`,
   - folder yang diunggah menjadi `frontend/dist`.
3. Alamat situs: `https://NAMA-AKUN.github.io/NAMA-REPO/`.
4. Alamat API di `frontend/public/config.json` ikut ter-commit. Pastikan itu alamat publik yang memang boleh dibagikan.

## Langkah 4. Uji situs yang sudah online

1. Buka alamat situs, klik **Daftar**, buat akun, lalu login.
2. Pasang satu iklan dengan foto. Foto harus tampil di Marketplace.
3. Dari akun lain (atau jendela penyamaran), buka iklan itu, chat penjual, tawar, sepakati harga, atur COD.
4. Cek di aplikasi mobile: akun, iklan, dan chat yang sama harus muncul.

## Bila ada masalah

| Gejala | Penyebab biasa | Perbaikan |
| --- | --- | --- |
| Layar "Server belum bisa dihubungi" | Alamat API salah, server mati, atau tunnel sudah berganti | Ubah `apiBaseUrl` di `config.json` |
| Situs HTTPS tapi tidak bisa memanggil API | API masih `http://` (diblokir browser: mixed content) | Pakai alamat API `https://` |
| Console browser menulis "CORS" | Backend belum mengizinkan alamat situs | Tim backend: atur `allowed_origins` di konfigurasi CORS Laravel |
| Foto iklan tidak tampil | `APP_URL` backend tidak sesuai alamat publik | Web sudah mengganti alamat asal foto ke alamat API, tapi sebaiknya `APP_URL` backend benar |
| Sudah ganti `config.json` tapi masih alamat lama | Cache browser atau CDN | Muat ulang paksa (Ctrl+F5) |
| Daftar ditolak berkali-kali | Server membatasi 5 pendaftaran per menit per alamat IP | Tunggu semenit |

## Yang perlu dijaga

- Jangan taruh kata sandi, `APP_KEY`, atau isi `.env` backend di repo atau di `config.json`.
  `config.json` hanya berisi alamat API publik.
- Server publik sebaiknya memakai `APP_DEBUG=false`.
- Nama domain sendiri bisa dipasang belakangan lewat pengaturan hosting yang dipilih.
