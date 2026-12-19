# Metro Store (Flutter, Android)

Marketplace mahasiswa Universitas Andalas.
**Status: belum dikompilasi atau dijalankan.** Secara bawaan aplikasi berjalan lokal: data contoh ada di lib/data.dart; sesi, favorit, iklan, chat, jadwal COD, dan notifikasi disimpan di HP (foto iklan yang diunggah tidak ikut disimpan), dan logout menghapus semuanya dan mengembalikan data contoh.

Sambungan ke Back-End ada di lib/api.dart dan baru aktif bila dijalankan dengan `--dart-define=API_URL=http://alamat-server:8000/api` (lihat "Mode server" di bawah). Per 19 Des backend memuat 32 endpoint. Yang dipakai layar: login dan daftar, iklan, kebutuhan (termasuk foto lewat `photo_url`), chat, penawaran, kesepakatan harga, usulan dan persetujuan COD, kalender COD (dari pesan chat yang disetujui), serta status TERJUAL / Terpenuhi yang ditentukan server. Fungsi untuk mengubah atau menghapus iklan dan kebutuhan, membuka satu iklan, dan GET /me/cod-schedules sudah ada di api.dart tetapi belum punya layar. Favorit dan notifikasi tidak ada di backend, jadi tetap di HP. Sambungan ke server ini belum pernah diuji lewat app yang berjalan; mode lokal tetap bawaan dan tidak berubah.

## Menjalankan (Flutter 3.35 atau lebih baru)
Buka folder ini di VS Code (folder yang berisi pubspec.yaml), lalu di terminal:

    flutter pub get
    flutter run                  (emulator Android atau HP)
    flutter run -d chrome        (opsional, di Chrome)

Folder ini sudah berisi android/ dan web/, jadi tidak perlu menjalankan `flutter create` lagi.

Di Chrome: tekan F12 lalu Ctrl+Shift+M untuk ukuran ponsel.
Pemeriksaan tambahan: `flutter analyze` dan `flutter test`.

Foto produk ada di assets/images/ (ganti dengan nama file yang sama bila perlu).

## Mode server (opsional)
Jalankan backend lebih dulu (folder backend, sesuai petunjuknya):

    php artisan migrate --seed
    php artisan storage:link
    php artisan serve --host=0.0.0.0

Lalu jalankan app dengan alamat server:

    flutter run --dart-define=API_URL=http://10.0.2.2:8000/api       (emulator Android: 10.0.2.2 = laptop)
    flutter run --dart-define=API_URL=http://IP-LAPTOP:8000/api      (HP asli di Wi-Fi yang sama)

Tanpa `--dart-define` app kembali ke mode lokal. Dengan server:
- Login memakai email dan password akun server (nama dan NIM diambil dari server). Akun contoh dari seeder backend (database/seeders/DemoUserSeeder.php) memakai password `password123`, misalnya pramudya@student.unand.ac.id dan fikri@student.unand.ac.id.
- Chat, penawaran, dan COD dimuat dari server tiap 5 detik; iklan dan kebutuhan tiap 30 detik. Untuk mencoba nego dua arah, buka dua akun di dua emulator atau perangkat.
- Aturan transaksi dijalankan server: harga disepakati lewat penawaran yang disetujui pihak lain ("Harga Pas" menyetujui tawaran lawan; bila belum ada, app mengirim penawaran di harga awal), COD hanya bisa diusulkan setelah harga disepakati, dan iklan menjadi TERJUAL setelah jadwal COD disetujui.
- Percakapan tidak disimpan di HP; server yang menyimpannya.

## APK untuk Demo Day

    flutter build apk --release

APK release memakai izin internet yang sudah ada di AndroidManifest.xml utama. Server `http://` (bukan https) hanya diizinkan di build debug; untuk APK release ke server http, tambahkan `android:usesCleartextTraffic="true"` pada tag `<application>` di android/app/src/main/AndroidManifest.xml. Cara paling aman untuk demo: `flutter run` di emulator (debug), dengan atau tanpa `--dart-define=API_URL=...`.

## Isi file
- lib/main.dart : awal aplikasi, tema, pemulihan sesi
- lib/data.dart : model dan data contoh
- lib/unand_data.dart : fakultas, program studi, UKM, syarat
- lib/state.dart : sesi, favorit, chat, nego, COD, notifikasi (dan sinkronisasi chat dengan server)
- lib/api.dart : semua panggilan ke Back-End dan pengubah jawaban server menjadi model app
- lib/messenger.dart : pesan singkat (snackbar) dari luar layar
- lib/rules.dart : aturan harga dan status TERJUAL
- lib/widgets.dart : bar atas, tab, kartu
- lib/screens/ : auth, browse, chat, post, more

## Ikon dan tampilan data (19 Des)
- Ikon aplikasi memakai logo persegi membulat tim (android/app/src/main/res: ic_launcher_foreground.png dan mipmap-anydpi-v26/ic_launcher.xml). Latar ikon dibuat transparan supaya logo tidak terpotong dan tetap berbentuk kotak membulat; launcher Pixel memang membulatkan ikon yang berlatar penuh. Untuk latar hijau penuh, ikuti komentar di ic_launcher.xml. Setelah mengganti ikon, hapus aplikasi di emulator lalu `flutter run` lagi supaya ikon lama tidak tertinggal.
- Dengan server: kartu dan detail kebutuhan memberi tanda "Mendesak" bila tenggat tinggal 3 hari atau kurang (aturan yang sama dengan backend). Layar Beranda, Marketplace, dan Need It menampilkan "Memuat data dari server..." saat pertama memuat, dan kotak merah dengan tombol "Coba lagi" bila server tidak terjangkau.
- Pesan validasi server yang berbahasa Inggris untuk kasus umum (sudah dipakai, wajib diisi, minimal karakter, email salah) ditampilkan dalam bahasa Indonesia; pesan lain ditampilkan apa adanya.

## Catatan
- Pada emulator, simpan satu gambar di galeri dulu: Daftar tahap 1 mewajibkan foto KTM.
- Daftar tahap 1 juga mewajibkan Password (minimal 8 karakter, kolom di bawah foto KTM). Tidak ada pindai wajah.
  Tanpa server, password hanya diperiksa di layar (minimal 8 karakter) dan tidak disimpan atau dikirim ke mana pun. Dengan server, password dikirim ke server saat daftar dan login (tidak disimpan di HP). Layar Login juga meminta password dengan aturan yang sama.
- Lokasi COD dari daftar kampus langsung disetujui lawan (simulasi). Lokasi yang diketik sendiri
  memunculkan kartu Setuju / Ajukan alternatif / Tolak.
- Peta COD berupa gambar ilustrasi; menekannya membuka Google Maps.
- Daftar program studi belum diverifikasi ke laman resmi Unand.
