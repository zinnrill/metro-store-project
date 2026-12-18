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

    public function test_new_message_in_same_second_after_read_is_unread(): void
    {
        $this->freezeTime();
        $need = $this->need();
        $chat = $this->chat($need);
        $first = $this->postJson("/api/conversations/$chat/messages", ['body' => 'Pertama'])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->owner);
        $this->postJson("/api/conversations/$chat/read")->assertOk();
        Sanctum::actingAs($this->buyer);
        $second = $this->postJson("/api/conversations/$chat/messages", ['body' => 'Kedua'])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/conversations')->assertOk()->assertJsonPath('data.0.unread_count', 1);
        $this->getJson("/api/conversations/$chat/messages?after_id=$first")->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $second);
        $this->postJson("/api/conversations/$chat/read")->assertOk();
        $this->getJson('/api/conversations')->assertOk()->assertJsonPath('data.0.unread_count', 0);
    }

    public function test_message_shapes_validation_and_listing_cod(): void
    {
        $listing = \App\Models\Listing::where('status', 'available')->firstOrFail();
        $owner = $listing->user;
        Sanctum::actingAs($this->buyer);
        $this->postJson('/api/conversations', ['listing_id' => $listing->id, 'need_request_id' => 1])->assertUnprocessable()->assertJsonStructure(['errors']);
        $chat = $this->postJson('/api/conversations', ['listing_id' => $listing->id])
            ->assertCreated()->assertJsonPath('data.peer.role', 'seller')->json('data.id');
        $this->postJson("/api/conversations/$chat/messages", ['body' => str_repeat('a', 2001)])->assertUnprocessable()->assertJsonStructure(['errors' => ['body']]);
        $this->postJson("/api/conversations/$chat/offers", ['price' => 0])->assertUnprocessable();
        $offer = $this->postJson("/api/conversations/$chat/offers", ['price' => 35000, 'message' => 'Tawar'])->assertCreated()->json('data.id');
        $this->getJson("/api/conversations/$chat/messages")->assertOk()->assertJsonPath('data.0.type', 'offer')
            ->assertJsonPath('data.0.body', null)->assertJsonPath('data.0.offer.message', 'Tawar');
        Sanctum::actingAs($owner);
        $this->postJson("/api/offers/$offer/accept")->assertOk();
        $this->getJson("/api/conversations/$chat/messages")->assertOk()
            ->assertJsonPath('data.1.type', 'system')->assertJsonPath('data.1.body', 'Harga disepakati: Rp35.000.')
            ->assertJsonPath('data.1.sender', null)->assertJsonPath('data.1.offer', null)->assertJsonPath('data.1.cod', null);
        $this->postJson("/api/conversations/$chat/cod-proposals", ['place' => 'Kampus', 'scheduled_at' => now()->subDay()->toIso8601String()])->assertUnprocessable();
        $cod = $this->postJson("/api/conversations/$chat/cod-proposals", [
            'place' => 'Kampus', 'scheduled_at' => now()->addDay()->toIso8601String(), 'note' => 'Lobi',
        ])->assertCreated()->json('data.id');
        $this->getJson("/api/conversations/$chat/messages")->assertOk()->assertJsonPath('data.2.type', 'cod')->assertJsonPath('data.2.body', null)->assertJsonPath('data.2.cod.note', 'Lobi');
        Sanctum::actingAs($this->buyer);
        $this->postJson("/api/cod-proposals/$cod/approve")->assertOk()->assertJsonPath('data.context_status', 'completed');
        $this->postJson('/api/conversations', ['listing_id' => $listing->id])->assertConflict();
        $this->postJson("/api/conversations/$chat/offers", ['price' => 1000])->assertConflict();
        $this->getJson("/api/conversations/$chat/messages")->assertOk()->assertJsonPath('data.3.type', 'system')->assertJsonPath('data.3.cod', null);
        $this->getJson('/api/me/cod-schedules?month=2026-13')->assertUnprocessable();
    }

    public function test_hidden_owner_cannot_receive_new_conversation(): void
    {
        $need = $this->need();
        $this->owner->status = User::STATUS_SUSPENDED;
        $this->owner->save();
        Sanctum::actingAs($this->buyer);
        $this->getJson("/api/need-requests/$need")->assertNotFound();
        $this->postJson('/api/conversations', ['need_request_id' => $need])->assertNotFound();
    }

    public function test_calendar_wib_month_boundary(): void
    {
        $this->travelTo(\Illuminate\Support\Carbon::parse('2026-12-29T00:00:00Z'));
        $need = $this->need();
        $chat = $this->chat($need);
        $offer = $this->postJson("/api/conversations/$chat/offers", ['price' => 30000])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->owner);
        $this->postJson("/api/offers/$offer/accept")->assertOk();
        $cod = $this->postJson("/api/conversations/$chat/cod-proposals", [
            'place' => 'Kampus', 'scheduled_at' => '2026-12-31T17:00:00Z',
        ])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->buyer);
        $this->postJson("/api/cod-proposals/$cod/approve")->assertOk();
        $this->getJson('/api/me/cod-schedules?month=2026-12')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/me/cod-schedules?month=2027-01')->assertOk()->assertJsonPath('data.0.id', $cod);
    }
}
