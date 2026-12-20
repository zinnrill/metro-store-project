import { apiData } from './client';

// Data acuan dari server: fakultas/prodi, organisasi, kategori. Bila server belum menjawab,
// daftar bawaan di bawah (sama dengan aplikasi mobile) dipakai agar form tetap bisa dibuka.

export const FALLBACK_FACULTIES = [
  { name: 'Fakultas Hukum (FH)', programs: ['Hukum'] },
  { name: 'Fakultas Pertanian (FAPERTA)', programs: ['Agroteknologi', 'Agribisnis', 'Ilmu Tanah', 'Proteksi Tanaman', 'Penyuluhan Pertanian'] },
  { name: 'Fakultas Kedokteran (FK)', programs: ['Kedokteran', 'Psikologi', 'Ilmu Biomedis'] },
  { name: 'Fakultas MIPA (FMIPA)', programs: ['Kimia', 'Biologi', 'Matematika', 'Fisika'] },
  { name: 'Fakultas Ekonomi dan Bisnis (FEB)', programs: ['Ekonomi', 'Manajemen', 'Akuntansi'] },
  { name: 'Fakultas Peternakan (FATERNA)', programs: ['Peternakan'] },
  { name: 'Fakultas Ilmu Budaya (FIB)', programs: ['Ilmu Sejarah', 'Sastra Indonesia', 'Sastra Inggris', 'Sastra Minangkabau', 'Sastra Jepang'] },
  { name: 'Fakultas Ilmu Sosial dan Ilmu Politik (FISIP)', programs: ['Sosiologi', 'Antropologi Sosial', 'Ilmu Politik', 'Administrasi Publik', 'Hubungan Internasional', 'Ilmu Komunikasi'] },
  { name: 'Fakultas Teknik (FT)', programs: ['Teknik Mesin', 'Teknik Sipil', 'Teknik Industri', 'Teknik Lingkungan', 'Teknik Elektro', 'Arsitektur'] },
  { name: 'Fakultas Farmasi', programs: ['Farmasi'] },
  { name: 'Fakultas Teknologi Pertanian (FATETA)', programs: ['Teknik Pertanian dan Biosistem', 'Teknologi Pangan dan Hasil Pertanian', 'Teknologi Industri Pertanian'] },
  { name: 'Fakultas Kesehatan Masyarakat (FKM)', programs: ['Kesehatan Masyarakat', 'Gizi'] },
  { name: 'Fakultas Keperawatan (FKep)', programs: ['Keperawatan'] },
  { name: 'Fakultas Kedokteran Gigi (FKG)', programs: ['Kedokteran Gigi'] },
  { name: 'Fakultas Teknologi Informasi (FTI)', programs: ['Teknik Komputer', 'Sistem Informasi', 'Informatika'] },
];

const ORG_INFO = {
  'MPM KM UNAND': 'Majelis Permusyawaratan Mahasiswa Keluarga Mahasiswa Universitas Andalas',
  'BEM KM UNAND': 'Badan Eksekutif Mahasiswa Keluarga Mahasiswa Universitas Andalas',
  'UKPM Genta Andalas': 'Unit Kegiatan Pers Mahasiswa Genta Andalas',
  UKS: 'Unit Kegiatan Seni',
  UKO: 'Unit Kegiatan Olahraga',
  Menwa: 'Resimen Mahasiswa',
  'KSR PMI': 'Korps Sukarela Palang Merah Indonesia',
  KOPMA: 'Koperasi Mahasiswa',
};

export const FALLBACK_ORGANIZATIONS = [
  'MPM KM UNAND', 'BEM KM UNAND', 'UKPM Genta Andalas', 'UKS', 'FKI Rabbani', 'AIESEC', 'UKO', 'Menwa',
  'Pramuka', 'MAPALA', 'Pandekar', 'Neo Telemetri', 'PHP', 'KSR PMI', 'KOPMA', 'Andalas Sinematografi', 'Penalaran', 'PIKA',
  'PIKMAG', 'HIPMI PT', 'KOSBEMA', 'ADS',
].map((name) => ({ name, description: ORG_INFO[name] || '' }));

export const FALLBACK_CATEGORIES = {
  goods: ['Elektronik', 'Buku', 'Laptop', 'Furnitur', 'Lainnya'],
  service: ['Fotografi', 'Pengetikan', 'Desain', 'Editing Video', 'Lainnya'],
};

// Kondisi barang yang dikenal server. Jasa tidak punya kondisi.
export const CONDITIONS = ['Baru', 'Bekas · Baik', 'Bekas · Layak'];

export async function fetchFaculties() {
  const rows = await apiData('/faculties', { auth: false });
  return (Array.isArray(rows) ? rows : [])
    .map((row) => ({
      name: String(row.name || ''),
      programs: (row.programs || [])
        .map((p) => (typeof p === 'string' ? p : String(p?.name || '')))
        .filter(Boolean),
    }))
    .filter((row) => row.name);
}

export async function fetchOrganizations() {
  const rows = await apiData('/organizations', { auth: false });
  return (Array.isArray(rows) ? rows : [])
    .map((row) => ({
      name: typeof row === 'string' ? row : String(row.name || ''),
      description: typeof row === 'string' ? '' : String(row.description || ''),
    }))
    .filter((row) => row.name);
}

/** Kategori per jenis: { goods: [nama], service: [nama] }. */
export async function fetchCategories() {
  const rows = await apiData('/categories', { auth: false });
  const result = { goods: [], service: [] };
  (Array.isArray(rows) ? rows : []).forEach((row) => {
    const name = String(row.name || '');
    if (!name) return;
    if (row.type === 'service') result.service.push(name);
    else if (row.type === 'goods') result.goods.push(name);
  });
  return result;
}
