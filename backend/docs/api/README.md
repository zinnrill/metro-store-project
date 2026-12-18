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
- [Koleksi smoke test](Metro_Store.smoke.postman_collection.json): 48 request, termasuk validasi negatif, dengan akun dummy, token dan ID dinamis. Jalankan hanya di database uji yang baru di-seed dan server lokal.

Lihat [README backend](../../README.md) untuk setup server dan langkah menjalankan tes. Desain v1/v2 yang sudah digantikan berada di [arsip](../archive/README.md).
