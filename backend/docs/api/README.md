# API Metro Store

Acuan: Kontrak API Final — Metro Store (15 Desember 2026), 32 endpoint. Gunakan `{host}/api`, tanpa awalan `v1`.

| Modul | File route | Jumlah |
|---|---|---:|
| Reference | `routes/api/reference.php` | 3 |
| Account | `routes/api/auth.php` | 5 |
| Market | `routes/api/listings.php` | 6 |
| Need It | `routes/api/need_requests.php` | 6 |
| Chat | `routes/api/chat.php` | 5 |
| Offer | `routes/api/offers.php` | 3 |
| COD | `routes/api/cod.php` | 4 |
| **Total** | | **32** |

`GET /api/health` adalah health check tambahan. Jalankan `php artisan route:list --path=api` dari folder backend.

- [Konvensi kode](KONVENSI_KODE.md)
- [Koleksi Postman manual](Metro_Store.postman_collection.json): impor ke Postman dan atur `base_url`, token, ID dan file foto.
- [Koleksi smoke test](Metro_Store.smoke.postman_collection.json): 51 request, termasuk validasi negatif, dengan akun dummy, token dan ID dinamis. Jalankan hanya di database uji yang baru di-seed dan server lokal.

Lihat [README backend](../../README.md) untuk setup server dan langkah menjalankan tes. Desain v1/v2 yang sudah digantikan berada di [arsip](../archive/README.md).


## Penyesuaian integrasi frontend (19 Desember 2026)

- Kondisi barang pada request dan response: `Baru`, `Bekas · Baik`, `Bekas · Layak`. Jasa tetap `null`.
- Alias input lama `Baik` → `Bekas · Baik`, `Layak` → `Bekas · Layak`. Alias web `Bekas - Sangat Baik` → `Bekas · Baik`, `Bekas - Baik` → `Bekas · Layak`. Filter `condition` mengikuti pemetaan yang sama. Data lama yang sudah tersimpan sebagai `Baik` tidak dapat dibedakan dari barang baru yang sebelumnya dinormalisasi menjadi `Baik`; pemilik dapat memperbaiki kondisi iklannya jika masih tersedia.
- `GET /api/listings` tetap hanya menampilkan barang/jasa tersedia. Gunakan `?status=all` untuk beranda yang juga menampilkan iklan terjual, `?status=completed` untuk terjual saja, atau `?status=available` untuk tersedia saja. Filter dan paginasi tetap berlaku.
- `GET /api/listings/{id}` dapat membaca iklan selesai dari penjual aktif, termasuk oleh pengguna lain. Pada response `status: completed`, frontend menampilkan label Terjual (atau Selesai untuk jasa) dan menonaktifkan tindakan transaksi. Backend tetap menolak percakapan baru pada iklan selesai. Iklan dihapus dan penjual tidak aktif tetap tersembunyi dari pengguna lain.
- Seeder organisasi sudah berisi 22 nama. Jika instalasi lama hanya memiliki 8, jalankan `php artisan db:seed --class=OrganizationSeeder` dari folder backend dan cek `GET /api/organizations`. Deskripsi 14 organisasi boleh null.
- Favorit dan notifikasi masih di luar kontrak. Rate limit register dan login tidak diubah.
