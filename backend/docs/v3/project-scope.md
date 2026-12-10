# Metro Store v3 — Scope (draft review tim)
Keputusan pengguna: tanpa lelang dan biometrik; KTM diperiksa admin; login email/password, Google, Microsoft; akun belum terverifikasi boleh browse marketplace tetapi tidak bertransaksi; kedua pihak mengonfirmasi setelah COD; penawaran/counter/accept/reject; COD terstruktur dan kalender; Need It dengan deadline, foto, durasi, jenis jasa dan waktu dibutuhkan; Rp0 valid; pembayaran langsung tanpa gateway; admin web; pencarian gabungan.
A: foundation, schema, auth, user, marketplace, KTM. B: Need It, chat, offers, COD, deals, notifications, moderation. Pembagian perlu review tim.
Pertahankan Laravel 12, MySQL, Sanctum, /api/v1. Tidak ada cart, shipping, auction, biometrik atau payment gateway.
Desain usulan: satu deal aktif per konteks, reservasi atomik setelah harga dan jadwal disetujui, dua konfirmasi idempoten setelah COD; kalender dari jadwal yang disetujui. Jangan menganggap kesepakatan sebagai bukti pembayaran.
Keputusan terbuka: reschedule/cancel/no-show, retensi, Microsoft tenant, format uang, akses chat setelah penutupan, batas foto Need It, autentikasi web, provider push. Validasi Figma dan MySQL diperlukan.
Dokumen v2 tetap di lokasi lama sebagai arsip historis; jangan gunakan untuk implementasi fitur yang berubah. Tunda migration sampai review v3 selesai.
