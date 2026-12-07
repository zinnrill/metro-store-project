# Metro Store (Flutter, Android)

Marketplace mahasiswa Universitas Andalas.
**Status: tampilan versi ini ditulis ulang mengikuti desain, tetapi belum dikompilasi atau dijalankan.**

## Menjalankan (Flutter 3.35 atau lebih baru)
Buka folder ini di VS Code (folder yang berisi pubspec.yaml), lalu di terminal:

    flutter create . --platforms=android,web --org com.metrostore --project-name metro_store
    flutter pub get
    flutter run -d chrome        (atau: flutter run, untuk emulator/HP)

Di Chrome: tekan F12 lalu Ctrl+Shift+M untuk ukuran ponsel.
Pemeriksaan tambahan: `flutter analyze` dan `flutter test`.

Foto produk dipotong dari gambar desain (resolusinya kecil). Untuk lebih tajam, ekspor foto asli dari Figma
lalu timpa file di assets/images/ dengan nama yang sama.
`dart run tool/ambil_foto.dart` mengganti foto desain dengan foto acak, jadi jangan dipakai bila ingin sama dengan desain.

## Menyambung ke Back-End
Tanpa API_URL aplikasi memakai data contoh.

    flutter run --dart-define=API_URL=http://10.0.2.2:8000/api

(10.0.2.2 = komputer sendiri bila memakai emulator.)

Kontrak yang diasumsikan (cocokkan dengan tim backend, lihat lib/api.dart):

| Method | Path | Jawaban |
|---|---|---|
| POST | /register, /login | {"token": "..."} |
| POST | /logout | bebas |
| GET | /listings | daftar, atau {"data": [...]} |
| GET | /need-requests | daftar, atau {"data": [...]} |

Yang sudah memakai API: daftar, login, logout, daftar produk, daftar kebutuhan.
Pasang iklan, chat, penawaran, dan COD masih lokal.

Untuk APK yang memakai API, tambahkan di android/app/src/main/AndroidManifest.xml
(di atas tag application): `<uses-permission android:name="android.permission.INTERNET"/>`.
Untuk alamat http (bukan https) tambahkan juga `android:usesCleartextTraffic="true"` pada tag application.

## APK untuk Demo Day

    flutter build apk --release

## Isi file
- lib/main.dart : awal aplikasi, tema, pemulihan sesi
- lib/data.dart : model dan data contoh
- lib/unand_data.dart : fakultas, program studi, UKM, syarat
- lib/state.dart : sesi, favorit, chat, nego, COD, notifikasi
- lib/api.dart : HTTP dan JSON ke Back-End
- lib/rules.dart : aturan harga dan status TERJUAL
- lib/widgets.dart : bar atas, tab, kartu, status memuat
- lib/screens/ : auth, browse, chat, post, more

## Catatan
- Pada emulator, simpan satu gambar di galeri dulu: Daftar tahap 1 mewajibkan foto KTM.
- Lokasi COD dari daftar kampus langsung disetujui lawan (simulasi). Lokasi yang diketik sendiri
  memunculkan kartu Setuju / Ajukan alternatif / Tolak.
- Peta COD berupa gambar dari desain; menekannya membuka Google Maps.
- Daftar program studi belum diverifikasi ke laman resmi Unand.
