<?php

namespace Tests\Feature;

use App\Models\StudentProfile;
use App\Models\User;
use Database\Seeders\FacultySeeder;
use Database\Seeders\OrganizationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([FacultySeeder::class, OrganizationSeeder::class]);
        Storage::fake('local');
    }

    private function registration(array $overrides = []): array
    {
        return array_replace([
            'name' => 'Mahasiswa Uji',
            'nim' => '2310952099',
            'email' => 'uji@student.unand.ac.id',
            'password' => 'test-password-123',
            'faculty' => 'Fakultas Teknik (FT)',
            'program' => 'Teknik Mesin',
            'organizations' => ['BEM KM UNAND'],
            'experiences' => ['Panitia'],
            'note' => 'Catatan',
            'terms_accepted_at' => '2026-12-04T10:00:00+07:00',
            'ktm_photo' => UploadedFile::fake()->image('ktm.jpg'),
        ], $overrides);
    }

    public function test_register_creates_pending_student_with_private_ktm_and_token(): void
    {
        $response = $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration(['role' => 'admin', 'status' => 'suspended']))
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.terms_accepted_at', '2026-12-04T03:00:00Z')
            ->assertJsonStructure(['data' => ['user' => ['created_at']]])
            ->assertJsonPath('data.user.program', 'Teknik Mesin')
            ->assertJsonPath('data.user.organizations.0', 'BEM KM UNAND');
        $this->assertNotEmpty($response->json('data.token'));
        $user = User::where('email', 'uji@student.unand.ac.id')->firstOrFail();
        $this->assertTrue(Hash::check('test-password-123', $user->password));
        $this->assertSame('student', $user->role);
        $this->assertSame('active', $user->status);
        $this->assertSame('pending', $user->studentProfile->verification_status);
        $verification = $user->studentProfile->verifications()->firstOrFail();
        Storage::disk('local')->assertExists($verification->ktm_image_path);
        $this->assertStringNotContainsString('ktm_image_path', $response->getContent());
        $this->assertStringNotContainsString('test-password-123', $response->getContent());
    }

    public function test_register_rejects_invalid_faculty_program_and_missing_ktm(): void
    {
        $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration(['program' => 'Informatika']))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['program']]);
        $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration(['ktm_photo' => null]))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['ktm_photo']]);
        $this->assertDatabaseCount('users', 0);
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_register_rejects_duplicate_email_and_nim(): void
    {
        $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration())->assertCreated();
        $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration())
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['email', 'nim']]);
        $this->assertDatabaseCount('users', 1);
        $this->assertCount(1, Storage::disk('local')->allFiles());
    }

    public function test_login_logout_and_token_revocation(): void
    {
        $user = User::factory()->create(['password' => 'test-password-123']);
        $response = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'test-password-123'])
            ->assertOk()->assertJsonPath('data.user.id', $user->id);
        $token = $response->json('data.token');
        $this->assertNotEmpty($token);
        $other = $user->createToken('other')->accessToken;

        $this->withToken($token)->postJson('/api/logout')->assertNoContent();
        $this->assertDatabaseCount('personal_access_tokens', 1);
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $other->id]);
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_bad_credentials_and_inactive_account_are_rejected(): void
    {
        $user = User::factory()->create(['password' => 'test-password-123']);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])
            ->assertUnauthorized()->assertJsonPath('success', false);
        $token = $user->createToken('existing')->plainTextToken;
        $user->status = User::STATUS_SUSPENDED;
        $user->save();
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'test-password-123'])
            ->assertForbidden();
        $this->withToken($token)->getJson('/api/me')->assertForbidden();
    }

    public function test_profile_can_be_read_and_updated_only_with_token(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
        $this->putJson('/api/me', ['name' => 'Tidak sah'])->assertUnauthorized();
        $token = $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration())->assertCreated()->json('data.token');
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/me')
            ->assertOk()->assertJsonPath('data.nim', '2310952099');
        $this->withToken($token)->putJson('/api/me', [
            'name' => 'Nama Baru', 'note' => null, 'organizations' => [], 'role' => 'admin',
        ])->assertOk()->assertJsonPath('data.name', 'Nama Baru')
            ->assertJsonPath('data.organizations', []);
        $this->assertDatabaseHas('users', ['email' => 'uji@student.unand.ac.id', 'role' => 'student']);
        $this->withToken($token)->putJson('/api/me', ['faculty' => 'Fakultas Teknik (FT)'])
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['program']]);
    }

    public function test_verified_profile_can_update_program_according_to_contract(): void
    {
        $token = $this->withHeader('Accept', 'application/json')
            ->post('/api/register', $this->registration())->assertCreated()->json('data.token');
        $profile = StudentProfile::where('nim', '2310952099')->firstOrFail();
        $profile->verification_status = StudentProfile::VERIFICATION_VERIFIED;
        $profile->save();
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->putJson('/api/me', [
            'faculty' => 'Fakultas Teknik (FT)', 'program' => 'Teknik Sipil',
        ])->assertOk()->assertJsonPath('data.program', 'Teknik Sipil');
        $this->assertSame('Teknik Sipil', $profile->fresh()->studyProgram->name);
    }
}
