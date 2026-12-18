<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\NeedRequest;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BackendBTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private User $buyer;
    private User $outsider;
    private int $categoryId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->owner = User::factory()->create()->refresh();
        $this->buyer = User::factory()->create()->refresh();
        $this->outsider = User::factory()->create()->refresh();
        $this->categoryId = Category::where('type', 'goods')->firstOrFail()->id;
    }

    private function need(): int
    {
        Sanctum::actingAs($this->owner);
        return $this->postJson('/api/need-requests', [
            'title' => 'Kalkulator Uji Backend B', 'type' => 'goods', 'category_id' => $this->categoryId,
            'description' => 'Untuk praktikum', 'budget' => 50000, 'deadline' => now()->addDays(2)->toIso8601String(),
        ])->assertCreated()->assertJsonPath('data.budget', 50000)->assertJsonPath('data.urgent', true)->json('data.id');
    }

    private function chat(int $need): int
    {
        Sanctum::actingAs($this->buyer);
        return $this->postJson('/api/conversations', ['need_request_id' => $need])
            ->assertCreated()->assertJsonPath('data.peer.id', $this->owner->id)
            ->assertJsonPath('data.context.type', 'need_request')->json('data.id');
    }

    public function test_need_crud_and_permissions(): void
    {
        $need = $this->need();
        $this->getJson('/api/me/need-requests')->assertOk()->assertJsonCount(1, 'data');
        $this->putJson("/api/need-requests/$need", ['budget' => 0])->assertOk()->assertJsonPath('data.budget', 0);
        Sanctum::actingAs($this->buyer);
        $this->getJson('/api/need-requests?search=Kalkulator%20Uji')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/need-requests/$need")->assertOk()->assertJsonPath('data.requester.id', $this->owner->id);
        $this->putJson("/api/need-requests/$need", ['budget' => 5])->assertForbidden();
        $this->deleteJson("/api/need-requests/$need")->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->deleteJson("/api/need-requests/$need")->assertNoContent();
        $this->assertSoftDeleted('need_requests', ['id' => $need]);
        $this->getJson("/api/need-requests/$need")->assertNotFound();
    }

    public function test_need_validation_and_image(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->owner);
        $this->postJson('/api/need-requests', ['type' => 'goods', 'budget' => -1])->assertUnprocessable();
        $need = $this->need();
        $this->putJson("/api/need-requests/$need", ['type' => 'service'])->assertUnprocessable();
        $this->put("/api/need-requests/$need", ['photo' => UploadedFile::fake()->image('need.jpg')], ['Accept' => 'application/json'])
            ->assertOk();
        Storage::disk('public')->assertExists(NeedRequest::findOrFail($need)->photo_path);
    }

    public function test_chat_idempotency_messages_read_and_privacy(): void
    {
        $need = $this->need();
        $this->postJson('/api/conversations', ['need_request_id' => $need])->assertUnprocessable();
        $chat = $this->chat($need);
        $this->postJson('/api/conversations', ['need_request_id' => $need])->assertOk()->assertJsonPath('data.id', $chat);
        $this->postJson('/api/conversations', [])->assertUnprocessable();
        $this->postJson("/api/conversations/$chat/messages", ['body' => 'Halo'])->assertCreated()->assertJsonPath('data.type', 'text');
        $this->getJson('/api/conversations')->assertOk()->assertJsonPath('data.0.unread_count', 0);
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/conversations')->assertOk()->assertJsonPath('data.0.unread_count', 1);
        $this->getJson("/api/conversations/$chat/messages")->assertOk()->assertJsonPath('data.0.body', 'Halo');
        $this->postJson("/api/conversations/$chat/read")->assertOk()->assertJsonStructure(['data' => ['last_read_at']]);
        $this->getJson('/api/conversations')->assertOk()->assertJsonPath('data.0.unread_count', 0);
        Sanctum::actingAs($this->outsider);
        $this->getJson("/api/conversations/$chat/messages")->assertNotFound();
        $this->postJson("/api/conversations/$chat/messages", ['body' => 'x'])->assertNotFound();
        $this->postJson("/api/conversations/$chat/read")->assertNotFound();
    }

    public function test_offers_cod_and_context_closure(): void
    {
        $need = $this->need();
        $chat = $this->chat($need);
        Sanctum::actingAs($this->outsider);
        $other = $this->postJson('/api/conversations', ['need_request_id' => $need])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->buyer);
        $schedule = ['place' => 'Kampus', 'scheduled_at' => now()->addDay()->toIso8601String()];
        $this->postJson("/api/conversations/$chat/cod-proposals", $schedule)->assertConflict();
        $offer1 = $this->postJson("/api/conversations/$chat/offers", ['price' => 25000])->assertCreated()->json('data.id');
        $offer2 = $this->postJson("/api/conversations/$chat/offers", ['price' => 30000])->assertCreated()->json('data.id');
        $this->assertDatabaseHas('offers', ['id' => $offer1, 'status' => 'countered']);
        $this->postJson("/api/offers/$offer2/accept")->assertForbidden();
        Sanctum::actingAs($this->outsider);
        $this->postJson("/api/offers/$offer2/accept")->assertNotFound();
        Sanctum::actingAs($this->owner);
        $this->postJson("/api/offers/$offer1/accept")->assertConflict();
        $this->postJson("/api/offers/$offer2/reject")->assertOk()->assertJsonPath('data.status', 'rejected');
        $offer3 = $this->postJson("/api/conversations/$chat/offers", ['price' => 35000])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->buyer);
        $this->postJson("/api/offers/$offer3/accept")->assertOk()->assertJsonPath('data.agreed_price', 35000);
        $cod1 = $this->postJson("/api/conversations/$chat/cod-proposals", $schedule)->assertCreated()->json('data.id');
        $this->postJson("/api/cod-proposals/$cod1/approve")->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->postJson("/api/cod-proposals/$cod1/reject")->assertOk()->assertJsonPath('data.status', 'rejected');
        $cod2 = $this->postJson("/api/conversations/$chat/cod-proposals", $schedule)->assertCreated()->json('data.id');
        Sanctum::actingAs($this->buyer);
        $this->postJson("/api/cod-proposals/$cod2/approve")->assertOk()->assertJsonPath('data.context_status', 'fulfilled');
        $this->postJson("/api/conversations/$chat/messages", ['body' => 'No'])->assertConflict();
        $this->getJson("/api/conversations/$chat/messages")->assertOk();
        $this->getJson('/api/me/cod-schedules?month='.now('Asia/Jakarta')->addDay()->format('Y-m'))->assertOk()->assertJsonPath('data.0.id', $cod2);
        $this->getJson("/api/need-requests/$need")->assertNotFound();
        Sanctum::actingAs($this->outsider);
        $this->postJson("/api/conversations/$other/messages", ['body' => 'No'])->assertConflict();
        $this->getJson('/api/conversations')->assertOk()->assertJsonPath('data.0.closed', true);
        Sanctum::actingAs($this->owner);
        $this->getJson("/api/need-requests/$need")->assertOk()->assertJsonPath('data.status', 'fulfilled');
        $this->putJson("/api/need-requests/$need", ['budget' => 100])->assertConflict();
    }
}
