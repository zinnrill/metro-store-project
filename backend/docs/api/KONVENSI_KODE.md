# Konvensi Kode API — Metro Store

Dokumen ini membuat kode Backend A dan Backend B berbentuk sama. Acuan isi API: **Kontrak API Final**.

## 1. Struktur dan penamaan

| Hal | Aturan | Contoh |
|---|---|---|
| Route | Satu file per modul di `routes/api/`. Hanya ubah file modul Anda | `routes/api/listings.php` |
| Controller | `app/Http/Controllers/Api/{Modul}Controller.php`, tipis | `ListingController` |
| Validasi | `app/Http/Requests/{Aksi}{Modul}Request.php`, turunan `ApiFormRequest` | `StoreListingRequest` |
| Bentuk JSON | `app/Http/Resources/{Modul}Resource.php` | `ListingResource` |
| Logika bisnis | `app/Services/{Modul}Service.php`, hanya bila lebih dari validasi sederhana | `OfferService` |
| Hak akses | `app/Policies/{Model}Policy.php` | `ListingPolicy` |
| Test | `tests/Feature/{Modul}Test.php` | `ListingTest` |

Tidak ada awalan `v1`. Semua path mengikuti Kontrak API Final.

## 2. Pola satu endpoint

```
route (routes/api/*.php)
  -> Controller        ambil input yang sudah tervalidasi, panggil model atau service
  -> FormRequest       validasi (turunan ApiFormRequest)
  -> Policy            hak akses (kepemilikan), lewat Gate::authorize()
  -> Resource          bentuk JSON keluaran
  -> ApiResponse       pembungkus {success, message, data}
```

Controller tidak berisi aturan bisnis panjang. Contoh pola paling sederhana ada di `ReferenceController`.

## 3. Aturan keluaran (wajib sama di semua modul)

- Selalu pakai `ApiResponse::success/created/paginated/noContent`. Jangan `return response()->json(...)` manual.
- **Uang:** `Format::rupiah($model->price)` menghasilkan angka bulat, bukan string `"310000.00"`.
- **Tanggal:** `Format::iso($model->created_at)` menghasilkan `2026-12-20T07:00:00Z`.
- **Foto:** `Media::url($path)` menghasilkan `photo_url` atau `null`. Foto KTM disimpan dengan `Media::storePrivate()` dan tidak pernah dikirim ke klien.
- **ID:** angka bulat, bukan string.
- **Daftar:** `->paginate($request->integer('per_page', 20))`, lalu `ApiResponse::paginated($paginator, Resource::collection($paginator->getCollection())->resolve())`. `per_page` maksimal 100 (validasi di FormRequest).

## 4. Error

| Situasi | Cara |
|---|---|
| Validasi gagal | Otomatis oleh `ApiFormRequest` (422) |
| Tidak login | Otomatis (401) |
| Bukan pemilik | `Gate::authorize('update', $model)` (403) |
| Data tidak ada atau disembunyikan | `findOrFail()` (404) |
| Aturan bisnis menolak | `throw new ApiException('Pesan.', 409)` |

Data milik orang lain yang tidak boleh diketahui keberadaannya dijawab **404**. Data yang boleh dilihat tetapi tidak boleh diubah dijawab **403**.

## 5. Keamanan input

- `user_id`, `status`, `role`, dan kolom yang diisi server **tidak** masuk `$fillable`. Isi lewat properti terpisah:
  ```php
  $listing = new Listing($request->validated());
  $listing->user_id = $request->user()->id;
  $listing->status = Listing::STATUS_AVAILABLE;
  $listing->save();
  ```
- Jangan percaya `user_id`, `sender_id`, atau `status` dari body request.
- Pencarian LIKE: escape karakter `\`, `%`, dan `_` dari input pengguna.

## 6. Hal yang sering salah

- **PUT dengan unggah foto.** PHP tidak membaca body multipart pada metode PUT. Untuk mengubah iklan atau kebutuhan **beserta foto baru**, klien mengirim `POST` multipart dengan field tambahan `_method=PUT`. Tanpa foto, `PUT` JSON biasa berfungsi. Mohon dicatat di Kontrak API Final.
- `photo_url` memakai `APP_URL`. Isi `APP_URL` dengan alamat yang dipakai FE dan Mobile (misalnya `http://192.168.1.5:8000`), dan jalankan `php artisan storage:link` sekali.
- Nilai uang dari database bertipe `decimal`, jadi Eloquent mengembalikan string. Selalu lewatkan `Format::rupiah()`.

## 7. Daftar periksa Pull Request

- [ ] Path, method, nama field, dan kode status sama dengan Kontrak API Final.
- [ ] Respons memakai `ApiResponse`, uang lewat `Format::rupiah`, tanggal lewat `Format::iso`.
- [ ] Validasi di FormRequest, kepemilikan di Policy.
- [ ] Tidak ada `user_id`, `status`, atau `role` dari body request.
- [ ] Ada test untuk jalur sukses, 401, 403 atau 404, dan 422.
- [ ] Endpoint sudah dicoba lewat koleksi Postman (`docs/api/Metro_Store.postman_collection.json`).
- [ ] Hanya mengubah file modul sendiri. Perubahan file bersama (`bootstrap/app.php`, `app/Support/*`) dibuat di PR terpisah.
