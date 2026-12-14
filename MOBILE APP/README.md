# Metro Store (Flutter, Android)

Marketplace mahasiswa Universitas Andalas.
**Status: belum dikompilasi atau dijalankan.** Aplikasi berjalan sepenuhnya lokal (tanpa API/Back-End): data contoh ada di lib/data.dart, sesi dan favorit disimpan di HP.

## Menjalankan (Flutter 3.35 atau lebih baru)
Buka folder ini di VS Code (folder yang berisi pubspec.yaml), lalu di terminal:

    flutter create . --platforms=android,web --org com.metrostore --project-name metro_store
    flutter pub get
    flutter run -d chrome        (atau: flutter run, untuk emulator/HP)

Di Chrome: tekan F12 lalu Ctrl+Shift+M untuk ukuran ponsel.
Pemeriksaan tambahan: `flutter analyze` dan `flutter test`.

Foto produk ada di assets/images/ (ganti dengan nama file yang sama bila perlu).

## APK untuk Demo Day

    flutter build apk --release

## Isi file
- lib/main.dart : awal aplikasi, tema, pemulihan sesi
- lib/data.dart : model dan data contoh
- lib/unand_data.dart : fakultas, program studi, UKM, syarat
- lib/state.dart : sesi, favorit, chat, nego, COD, notifikasi
- lib/rules.dart : aturan harga dan status TERJUAL
- lib/widgets.dart : bar atas, tab, kartu
- lib/screens/ : auth, browse, chat, post, more

## Catatan
- Pada emulator, simpan satu gambar di galeri dulu: Daftar tahap 1 mewajibkan foto KTM.
- Daftar tahap 1 juga mewajibkan Password (minimal 8 karakter, kolom di bawah foto KTM). Tidak ada pindai wajah.
  Password hanya diperiksa di layar dan tidak disimpan atau dikirim ke mana pun; layar Login belum memintanya.
- Lokasi COD dari daftar kampus langsung disetujui lawan (simulasi). Lokasi yang diketik sendiri
  memunculkan kartu Setuju / Ajukan alternatif / Tolak.
- Peta COD berupa gambar ilustrasi; menekannya membuka Google Maps.
- Daftar program studi belum diverifikasi ke laman resmi Unand.
