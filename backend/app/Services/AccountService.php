<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\Organization;
use App\Models\StudentProfile;
use App\Models\StudyProgram;
use App\Models\User;
use App\Support\Media;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Throwable;

class AccountService
{
    public function register(array $data): array
    {
        $program = $this->program($data['faculty'], $data['program']);
        $path = null;

        try {
            $path = Media::storePrivate($data['ktm_photo'], 'ktm');
            return DB::transaction(function () use ($data, $program, $path) {
                $user = new User([
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'password' => $data['password'],
                ]);
                $user->role = User::ROLE_STUDENT;
                $user->status = User::STATUS_ACTIVE;
                $user->save();

                $profile = $user->studentProfile()->create([
                    'nim' => $data['nim'],
                    'study_program_id' => $program->id,
                    'experiences' => $data['experiences'] ?? [],
                    'note' => $data['note'] ?? null,
                    'terms_accepted_at' => now(),
                ]);
                $profile->verifications()->create(['ktm_image_path' => $path]);
                $this->syncOrganizations($user, $data['organizations'] ?? []);

                return $this->issueToken($user);
            });
        } catch (Throwable $e) {
            if ($path !== null) {
                Media::delete($path, Media::PRIVATE_DISK);
            }
            if ($e instanceof UniqueConstraintViolationException) {
                $errors = [];
                if (User::where('email', $data['email'])->exists()) {
                    $errors['email'] = ['Email sudah digunakan.'];
                }
                if (StudentProfile::where('nim', $data['nim'])->exists()) {
                    $errors['nim'] = ['NIM sudah digunakan.'];
                }
                if ($errors !== []) {
                    throw ValidationException::withMessages($errors);
                }
            }
            throw $e;
        }
    }

    public function login(array $data): array
    {
        $user = User::query()->where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            throw new ApiException('Email atau password salah.', 401);
        }
        if (!$user->isActive() || $user->deactivated_at !== null) {
            throw new ApiException('Akun tidak aktif.', 403);
        }

        return $this->issueToken($user);
    }

    public function update(User $user, array $data): User
    {
        $program = isset($data['faculty'], $data['program'])
            ? $this->program($data['faculty'], $data['program'])
            : null;

        return DB::transaction(function () use ($user, $data, $program) {
            $locked = User::query()->lockForUpdate()->findOrFail($user->id);
            if (!$locked->isActive() || $locked->deactivated_at !== null) {
                throw new ApiException('Akun tidak aktif.', 403);
            }
            $profile = $locked->studentProfile()->lockForUpdate()->first();
            if (!$profile) {
                throw new ApiException('Profil mahasiswa tidak ditemukan.', 409);
            }
            if (array_key_exists('name', $data)) {
                $locked->name = $data['name'];
                $locked->save();
            }
            if ($program !== null && $profile->study_program_id != $program->id) {
                if ($profile->verification_status === StudentProfile::VERIFICATION_VERIFIED) {
                    throw new ApiException('Perubahan program studi memerlukan verifikasi ulang.', 409);
                }
                $profile->study_program_id = $program->id;
            }
            foreach (['experiences', 'note'] as $key) {
                if (array_key_exists($key, $data)) {
                    $profile->{$key} = $data[$key];
                }
            }
            $profile->save();
            if (array_key_exists('organizations', $data)) {
                $this->syncOrganizations($locked, $data['organizations']);
            }

            return $locked->load(['studentProfile.studyProgram.faculty', 'organizations']);
        });
    }

    private function program(string $faculty, string $program): StudyProgram
    {
        $result = StudyProgram::query()
            ->where('name', $program)
            ->whereHas('faculty', fn ($query) => $query->where('name', $faculty))
            ->first();
        if (!$result) {
            throw ValidationException::withMessages(['program' => ['Program studi tidak sesuai dengan fakultas.']]);
        }

        return $result;
    }

    private function syncOrganizations(User $user, array $names): void
    {
        $ids = Organization::query()->whereIn('name', $names)->pluck('id');
        $user->organizations()->sync($ids->all());
    }

    private function issueToken(User $user): array
    {
        $user->load(['studentProfile.studyProgram.faculty', 'organizations']);

        return [
            'user' => $user,
            'token' => $user->createToken('metro-store', ['*'], now()->addDays(30))->plainTextToken,
        ];
    }
}
