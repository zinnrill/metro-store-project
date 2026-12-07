// Daftar program studi perlu dicocokkan lagi dengan laman resmi Unand.
const faculties = <String, List<String>>{
  'Fakultas Hukum (FH)': ['Hukum'],
  'Fakultas Pertanian (FAPERTA)': ['Agroteknologi', 'Agribisnis', 'Ilmu Tanah', 'Proteksi Tanaman', 'Penyuluhan Pertanian'],
  'Fakultas Kedokteran (FK)': ['Kedokteran', 'Psikologi', 'Ilmu Biomedis'],
  'Fakultas MIPA (FMIPA)': ['Kimia', 'Biologi', 'Matematika', 'Fisika'],
  'Fakultas Ekonomi dan Bisnis (FEB)': ['Ekonomi', 'Manajemen', 'Akuntansi'],
  'Fakultas Peternakan (FATERNA)': ['Peternakan'],
  'Fakultas Ilmu Budaya (FIB)': ['Ilmu Sejarah', 'Sastra Indonesia', 'Sastra Inggris', 'Sastra Minangkabau', 'Sastra Jepang'],
  'Fakultas Ilmu Sosial dan Ilmu Politik (FISIP)': ['Sosiologi', 'Antropologi Sosial', 'Ilmu Politik', 'Administrasi Publik', 'Hubungan Internasional', 'Ilmu Komunikasi'],
  'Fakultas Teknik (FT)': ['Teknik Mesin', 'Teknik Sipil', 'Teknik Industri', 'Teknik Lingkungan', 'Teknik Elektro', 'Arsitektur'],
  'Fakultas Farmasi': ['Farmasi'],
  'Fakultas Teknologi Pertanian (FATETA)': ['Teknik Pertanian dan Biosistem', 'Teknologi Pangan dan Hasil Pertanian', 'Teknologi Industri Pertanian'],
  'Fakultas Kesehatan Masyarakat (FKM)': ['Kesehatan Masyarakat', 'Gizi'],
  'Fakultas Keperawatan (FKep)': ['Keperawatan'],
  'Fakultas Kedokteran Gigi (FKG)': ['Kedokteran Gigi'],
  'Fakultas Teknologi Informasi (FTI)': ['Teknik Komputer', 'Sistem Informasi', 'Informatika'],
};

const organizations = ['MPM KM UNAND', 'BEM KM UNAND', 'UKPM Genta Andalas', 'UKS', 'FKI Rabbani', 'AIESEC', 'UKO', 'Menwa',
  'Pramuka', 'MAPALA', 'Pandekar', 'Neo Telemetri', 'PHP', 'KSR PMI', 'KOPMA', 'Andalas Sinematografi', 'Penalaran', 'PIKA',
  'PIKMAG', 'HIPMI PT', 'KOSBEMA', 'ADS'];

const organizationInfo = <String, String>{
  'MPM KM UNAND': 'Majelis Permusyawaratan Mahasiswa Keluarga Mahasiswa Universitas Andalas',
  'BEM KM UNAND': 'Badan Eksekutif Mahasiswa Keluarga Mahasiswa Universitas Andalas',
  'UKPM Genta Andalas': 'Unit Kegiatan Pers Mahasiswa Genta Andalas',
  'UKS': 'Unit Kegiatan Seni',
  'UKO': 'Unit Kegiatan Olahraga',
  'Menwa': 'Resimen Mahasiswa',
  'KSR PMI': 'Korps Sukarela Palang Merah Indonesia',
  'KOPMA': 'Koperasi Mahasiswa',
};

const termsText = '''A. Ketentuan Umum
Metro Store adalah platform untuk mempertemukan mahasiswa dalam jual beli barang, jasa, dan pemenuhan kebutuhan. Pengguna wajib memberikan identitas dan biodata yang benar.

B. Akun
Satu mahasiswa memakai satu akun. Pengguna bertanggung jawab atas aktivitas di akunnya.

C. Iklan dan Permintaan
Informasi, harga, kondisi, dan foto harus sesuai kenyataan. Barang atau jasa yang melanggar hukum atau aturan kampus dilarang.

D. Transaksi
Harga disepakati lewat chat. Pertemuan COD dilakukan di tempat dan waktu yang disetujui kedua pihak. Metro Store tidak memproses pembayaran.

E. Etika
Gunakan bahasa yang sopan, tepati janji, dan kabari lawan transaksi bila ada perubahan.

F. Privasi
Data dipakai untuk keperluan aplikasi dan tidak dibagikan tanpa persetujuan.

G. Sanksi
Pelanggaran dapat berakibat penghapusan iklan atau penonaktifan akun.''';
