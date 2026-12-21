<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Listing;
use App\Models\NeedRequest;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

/** Menguji fondasi bersama: bentuk respons, bentuk error, data referensi, dan seeder. */
class FoundationTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_endpoint_uses_api_prefix_without_v1(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ok');

        $this->getJson('/api/v1/health')->assertNotFound();
    }

    public function test_unknown_path_returns_json_error_envelope(): void
    {
        $this->getJson('/api/tidak-ada')
            ->assertNotFound()
            ->assertExactJson(['success' => false, 'message' => 'Data tidak ditemukan.']);
    }

    public function test_protected_route_without_token_returns_401_envelope(): void
    {
        Route::middleware('auth:sanctum')->get('/api/_uji-auth', fn () => 'ok');

        $this->getJson('/api/_uji-auth')
            ->assertUnauthorized()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Belum login atau token tidak valid.');
    }

    public function test_protected_api_routes_return_json_401_even_for_browser_requests(): void
    {
        foreach (['/api/me', '/api/conversations', '/api/listings/1', '/api/listings', '/api/favorites'] as $path) {
            $this->get($path, ['Accept' => 'text/html'])
                ->assertUnauthorized()
                ->assertExactJson(['success' => false, 'message' => 'Belum login atau token tidak valid.']);
        }

        $this->get('/api/me', ['Accept' => 'text/html', 'Authorization' => 'Bearer invalid-token'])
            ->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_cors_preflight_and_auth_error_for_cross_origin_bearer_requests(): void
    {
        config(['cors.allowed_origins' => ['*']]);
        $origin = 'https://mobile-web.example.test';
        foreach (['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] as $method) {
            $response = $this->call('OPTIONS', '/api/listings', [], [], [], [
                'HTTP_ORIGIN' => $origin,
                'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => $method,
                'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'authorization, content-type',
            ])->assertNoContent()->assertHeader('Access-Control-Allow-Origin', '*');

            $methods = strtolower((string) $response->headers->get('Access-Control-Allow-Methods'));
            $headers = strtolower((string) $response->headers->get('Access-Control-Allow-Headers'));
            $this->assertStringContainsString(strtolower($method), $methods);
            $this->assertStringContainsString('authorization', $headers);
            $this->assertStringContainsString('content-type', $headers);
            $response->assertHeaderMissing('Access-Control-Allow-Credentials');
        }

        $this->get('/api/me', ['Origin' => $origin, 'Accept' => 'text/html'])
            ->assertUnauthorized()
            ->assertHeader('Access-Control-Allow-Origin', '*')
            ->assertJsonPath('success', false);
    }

    public function test_reference_endpoints_return_seeded_data_without_login(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/faculties')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(15, 'data')
            ->assertJsonStructure(['data' => [['id', 'name', 'programs' => [['id', 'name']]]]]);

        $organizations = $this->getJson('/api/organizations')
            ->assertOk()
            ->assertJsonCount(22, 'data')
            ->assertJsonStructure(['data' => [['id', 'name', 'description']]]);

        $this->assertEqualsCanonicalizing([
            'MPM KM UNAND', 'BEM KM UNAND', 'UKPM Genta Andalas', 'UKS',
            'FKI Rabbani', 'AIESEC', 'UKO', 'Menwa', 'Pramuka', 'MAPALA',
            'Pandekar', 'Neo Telemetri', 'PHP', 'KSR PMI', 'KOPMA',
            'Andalas Sinematografi', 'Penalaran', 'PIKA', 'PIKMAG',
            'HIPMI PT', 'KOSBEMA', 'ADS',
        ], array_column($organizations->json('data'), 'name'));

        $this->getJson('/api/categories')->assertOk()->assertJsonCount(10, 'data');
        $this->getJson('/api/categories?type=goods')->assertOk()->assertJsonCount(5, 'data');
        $this->getJson('/api/categories?type=service')->assertOk()->assertJsonCount(5, 'data');
    }

    public function test_categories_rejects_unknown_type_with_422_envelope(): void
    {
        $this->getJson('/api/categories?type=barang')
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Validation failed')
            ->assertJsonStructure(['errors' => ['type']]);
    }

    public function test_demo_seeder_is_idempotent_and_matches_prototype_sample_data(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(12, User::count());              // 11 mahasiswa + 1 admin
        $this->assertSame(8, Listing::count());
        $this->assertSame(3, NeedRequest::count());
        $this->assertSame(10, Category::count());

        $pram = User::where('email', 'pramudya@student.unand.ac.id')->firstOrFail();
        $this->assertSame('student', $pram->role);
        $this->assertSame('verified', $pram->studentProfile->verification_status);
        $this->assertSame('Teknik Mesin', $pram->studentProfile->studyProgram->name);
        $this->assertTrue(password_verify('password123', $pram->password));
    }

    public function test_user_can_issue_sanctum_token(): void
    {
        $user = User::factory()->create();

        $this->assertNotEmpty($user->createToken('uji')->plainTextToken);
    }
}
