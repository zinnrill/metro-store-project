# Usulan kontrak tambahan — Favorit & Notifikasi In-App

Branch terpisah; di luar 32 endpoint kontrak final yang ada. Total usulan: 38 endpoint utama + health check. Tidak mengubah aturan COD dan chat. Semua endpoint baru menggunakan Bearer token Sanctum, akun aktif, dan envelope API standar. Base URL: `{host}/api`.

## Favorit

| Method | Path | Body / query | Respons |
|---|---|---|---|
| GET | /me/favorites (atau /favorites sebagai alias) | page, per_page (default 20, max 100) | 200; data array ListingResource, meta pagination |
| POST | /favorites | {"listing_id": 12} | 201 jika baru, 200 jika sudah ada; data {"listing_id":12,"is_favorite":true} |
| DELETE | /favorites/12 | — | 204, idempotent |

ID pada DELETE adalah ID listing, bukan ID baris favorit. Favorit bersifat pribadi; duplikat dicegah oleh unique constraint. Iklan sendiri ditolak (422); iklan terhapus atau penjual nonaktif tidak ditampilkan dan tidak bisa ditambahkan (404). Iklan completed dapat tetap tampil dalam daftar favorit dengan status completed, tetapi tidak dapat ditransaksikan. Aplikasi mengambil semua halaman favorit untuk sinkronisasi ikon hati atau menambah/menghapus ID pada state lokal setelah API sukses. Tidak ada field baru yang wajib pada endpoint listing lama. Sebelum revisi PR #13 masuk, detail listing completed milik orang lain masih mengikuti kontrak lama (404).

## Notifikasi in-app

| Method | Path | Body / query | Respons |
|---|---|---|---|
| GET | /notifications | status=all/unread/read, page, per_page | 200; data array, meta pagination + unread_count seluruh notifikasi belum dibaca |
| PATCH | /notifications/123/read | — | 200; notifikasi dengan is_read=true dan read_at |
| PATCH | /notifications/read-all | — | 200; data {"marked_count":2} |

Contoh respons item:

```json
{
  "id": 123,
  "type": "offer_received",
  "title": "Penawaran baru",
  "body": "Kamu menerima penawaran harga.",
  "data": {"conversation_id": 5, "actor_id": 8, "offer_id": 9, "message_id": 10},
  "is_read": false,
  "read_at": null,
  "created_at": "2026-12-19T00:00:00Z"
}
```

| type | Pemicu | data tambahan (selain conversation_id, actor_id) |
|---|---|---|
| message_received | Pesan teks baru | message_id |
| offer_received | Penawaran baru / counter | offer_id, message_id |
| offer_accepted | Penawaran diterima | offer_id |
| offer_rejected | Penawaran ditolak | offer_id |
| cod_proposed | Jadwal COD diusulkan | cod_proposal_id, message_id |
| cod_approved | COD disetujui dan konteks ditutup | cod_proposal_id, context_status |
| cod_rejected | COD ditolak | cod_proposal_id, context_status |

Notifikasi dibuat hanya untuk peserta lawan yang aktif dalam transaksi database yang sama; tidak ada notifikasi untuk aksi gagal, pengirim sendiri, atau peserta lain. Persetujuan COD menandai listing completed / Need It fulfilled sesuai kontrak saat ini; notifikasi cod_approved sekaligus memberitahu perubahan status tersebut, bukan konfirmasi COD fisik. Klik notifikasi membuka percakapan menggunakan conversation_id. Tidak ada isi pesan privat pada notifikasi. Pengguna hanya dapat membaca notifikasi miliknya sendiri (404 untuk ID akun lain). Mark read dan mark all idempotent.

Belum mendukung Firebase, push OS, WebSocket atau pengiriman retroaktif. Frontend dapat refresh ketika membuka layar notifikasi atau melakukan polling ringan selama aplikasi aktif. Tidak perlu server tambahan.

## Setup dan tes

Setelah checkout branch, jalankan `php artisan migrate` dari backend (dua tabel tambahan). Tidak perlu reset database. Jalankan `php artisan test --filter=FavoritesNotificationsTest` dan `php artisan test` pada database uji. Jangan migrate production sebelum persetujuan tim.
