<?php

namespace Database\Seeders;

use App\Models\Faculty;
use App\Models\StudyProgram;
use Illuminate\Database\Seeder;

/** Sumber: MOBILE APP/lib/unand_data.dart (daftar program studi perlu dicocokkan lagi dengan laman resmi Unand). */
class FacultySeeder extends Seeder
{
    private const DATA = [
        'Fakultas Hukum (FH)' => ['Hukum'],
        'Fakultas Pertanian (FAPERTA)' => ['Agroteknologi', 'Agribisnis', 'Ilmu Tanah', 'Proteksi Tanaman', 'Penyuluhan Pertanian'],
        'Fakultas Kedokteran (FK)' => ['Kedokteran', 'Psikologi', 'Ilmu Biomedis'],
        'Fakultas MIPA (FMIPA)' => ['Kimia', 'Biologi', 'Matematika', 'Fisika'],
        'Fakultas Ekonomi dan Bisnis (FEB)' => ['Ekonomi', 'Manajemen', 'Akuntansi'],
        'Fakultas Peternakan (FATERNA)' => ['Peternakan'],
        'Fakultas Ilmu Budaya (FIB)' => ['Ilmu Sejarah', 'Sastra Indonesia', 'Sastra Inggris', 'Sastra Minangkabau', 'Sastra Jepang'],
        'Fakultas Ilmu Sosial dan Ilmu Politik (FISIP)' => ['Sosiologi', 'Antropologi Sosial', 'Ilmu Politik', 'Administrasi Publik', 'Hubungan Internasional', 'Ilmu Komunikasi'],
        'Fakultas Teknik (FT)' => ['Teknik Mesin', 'Teknik Sipil', 'Teknik Industri', 'Teknik Lingkungan', 'Teknik Elektro', 'Arsitektur'],
        'Fakultas Farmasi' => ['Farmasi'],
        'Fakultas Teknologi Pertanian (FATETA)' => ['Teknik Pertanian dan Biosistem', 'Teknologi Pangan dan Hasil Pertanian', 'Teknologi Industri Pertanian'],
        'Fakultas Kesehatan Masyarakat (FKM)' => ['Kesehatan Masyarakat', 'Gizi'],
        'Fakultas Keperawatan (FKep)' => ['Keperawatan'],
        'Fakultas Kedokteran Gigi (FKG)' => ['Kedokteran Gigi'],
        'Fakultas Teknologi Informasi (FTI)' => ['Teknik Komputer', 'Sistem Informasi', 'Informatika'],
    ];

    public function run(): void
    {
        foreach (self::DATA as $facultyName => $programs) {
            $faculty = Faculty::query()->firstOrCreate(['name' => $facultyName]);

            foreach ($programs as $programName) {
                StudyProgram::query()->firstOrCreate(['faculty_id' => $faculty->id, 'name' => $programName]);
            }
        }
    }
}
