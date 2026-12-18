<?php

namespace Database\Seeders;

use App\Models\StudentProfile;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;

/**
 * Akun demo untuk FE, Mobile, dan Postman. Semua berpassword: password123
 * Nama dan program studi mengikuti data contoh di prototype dan aplikasi mobile.
 */
class DemoUserSeeder extends Seeder
{
    public const PASSWORD = 'password123';

    /** [nama, email, NIM, program studi] */
    public const STUDENTS = [
        ['Pramudya', 'pramudya@student.unand.ac.id', '2310952047', 'Teknik Mesin'],
        ['Fikri M.', 'fikri@student.unand.ac.id', '2110952001', 'Ilmu Komunikasi'],
        ['Nia S.', 'nia@student.unand.ac.id', '2110952002', 'Sastra Indonesia'],
        ['Rara L.', 'rara.l@student.unand.ac.id', '2110952003', 'Arsitektur'],
        ['Dimas A.', 'dimas@student.unand.ac.id', '2110952004', 'Informatika'],
        ['Tika N.', 'tika@student.unand.ac.id', '2110952005', 'Matematika'],
        ['Bima P.', 'bima@student.unand.ac.id', '2110952006', 'Sistem Informasi'],
        ['Sari W.', 'sari@student.unand.ac.id', '2110952007', 'Akuntansi'],
        ['Citra Lestari', 'citra@student.unand.ac.id', '2110952008', 'Manajemen'],
        ['Rara Isabela', 'rara.isabela@student.unand.ac.id', '2110952009', 'Arsitektur'],
        ['Ahmad F.', 'ahmad@student.unand.ac.id', '2110952010', 'Teknik Mesin'],
    ];

    public function run(): void
    {
        Model::unguarded(function () {
            foreach (self::STUDENTS as [$name, $email, $nim, $program]) {
                $user = User::query()->updateOrCreate(
                    ['email' => $email],
                    ['name' => $name, 'password' => self::PASSWORD, 'role' => User::ROLE_STUDENT, 'status' => User::STATUS_ACTIVE]
                );

                $user->studentProfile()->updateOrCreate([], [
                    'study_program_id' => StudyProgram::query()->where('name', $program)->firstOrFail()->id,
                    'nim' => $nim,
                    'verification_status' => StudentProfile::VERIFICATION_VERIFIED,
                    'verified_at' => now(),
                    'terms_accepted_at' => now(),
                ]);
            }

            User::query()->updateOrCreate(
                ['email' => 'admin@metrostore.test'],
                ['name' => 'Admin Metro Store', 'password' => self::PASSWORD, 'role' => User::ROLE_ADMIN, 'status' => User::STATUS_ACTIVE]
            );
        });
    }
}
