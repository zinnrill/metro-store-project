<?php

namespace Tests\Feature;

use App\Models\Listing;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FavoritesNotificationsTest extends TestCase
{
    use RefreshDatabase;

    private User $buyer;
    private User $other;
    private Listing $listing;
    private User $owner;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->buyer = User::factory()->create()->refresh();
        $this->other = User::factory()->create()->refresh();
        $this->listing = Listing::available()->firstOrFail();
        $this->owner = $this->listing->user;
    }

    public function test_new_endpoints_require_token(): void
    {
        $this->getJson('/api/me/favorites')->assertUnauthorized();
        $this->getJson('/api/favorites')->assertUnauthorized();
        $this->postJson('/api/favorites', [])->assertUnauthorized();
        $this->deleteJson('/api/favorites/1')->assertUnauthorized();
        $this->getJson('/api/notifications')->assertUnauthorized();
        $this->patchJson('/api/notifications/1/read')->assertUnauthorized();
        $this->patchJson('/api/notifications/read-all')->assertUnauthorized();
    }

    public function test_favorites_are_private_idempotent_paginated_and_can_be_removed(): void
    {
        $id = $this->listing->id;
        Sanctum::actingAs($this->buyer);
        $this->postJson('/api/favorites', ['listing_id' => $id, 'user_id' => $this->other->id])
            ->assertCreated()->assertJsonPath('data.is_favorite', true)->assertJsonPath('data.listing_id', $id);
        $this->postJson('/api/favorites', ['listing_id' => $id])->assertOk();
        $this->assertDatabaseCount('favorites', 1);
        $this->assertDatabaseHas('favorites', ['listing_id' => $id, 'user_id' => $this->buyer->id]);
        $canonical = $this->getJson('/api/me/favorites?per_page=1')->assertOk()
            ->assertJsonPath('data.0.id', $id)->assertJsonPath('meta.total', 1);
        $this->getJson('/api/favorites?per_page=1')->assertOk()->assertExactJson($canonical->json());
        $this->getJson('/api/me/favorites?per_page=101')->assertUnprocessable();
        $this->postJson('/api/favorites', ['listing_id' => 999999])->assertNotFound();
        $this->postJson('/api/favorites', ['listing_id' => -1])->assertUnprocessable();
        Sanctum::actingAs($this->other);
        $this->getJson('/api/me/favorites')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/favorites')->assertOk()->assertJsonCount(0, 'data');
        $this->deleteJson('/api/favorites/'.$id)->assertNoContent();
        $this->assertDatabaseCount('favorites', 1);
        Sanctum::actingAs($this->owner);
        $this->postJson('/api/favorites', ['listing_id' => $id])->assertUnprocessable();
        Sanctum::actingAs($this->buyer);
        $this->listing->status = Listing::STATUS_COMPLETED;
        $this->listing->save();
        $this->getJson('/api/me/favorites')->assertOk()->assertJsonPath('data.0.status', 'completed');
        $this->listing->delete();
        $this->getJson('/api/me/favorites')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/favorites', ['listing_id' => $id])->assertNotFound();
        $this->deleteJson('/api/favorites/'.$id)->assertNoContent();
        $this->deleteJson('/api/favorites/'.$id)->assertNoContent();
        $this->assertDatabaseCount('favorites', 0);
    }

    public function test_inactive_accounts_and_sellers_are_excluded(): void
    {
        Sanctum::actingAs($this->buyer);
        $this->postJson('/api/favorites', ['listing_id' => $this->listing->id])->assertCreated();
        $this->owner->status = User::STATUS_SUSPENDED;
        $this->owner->save();
        $this->getJson('/api/me/favorites')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/favorites', ['listing_id' => $this->listing->id])->assertNotFound();
        $this->buyer->status = User::STATUS_SUSPENDED;
        $this->buyer->save();
        Sanctum::actingAs($this->buyer);
        $this->getJson('/api/me/favorites')->assertForbidden();
        $this->getJson('/api/favorites')->assertForbidden();
        $this->getJson('/api/notifications')->assertForbidden();
        $this->patchJson('/api/notifications/read-all')->assertForbidden();
    }

    public function test_message_notifications_and_read_permissions(): void
    {
        Sanctum::actingAs($this->buyer);
        $chat = $this->postJson('/api/conversations', ['listing_id' => $this->listing->id])->assertCreated()->json('data.id');
        $this->postJson("/api/conversations/$chat/messages", ['body' => 'Rahasia chat'])->assertCreated();
        $this->postJson("/api/conversations/$chat/messages", ['body' => 'Halo'])->assertCreated();
        $this->getJson('/api/notifications')->assertOk()->assertJsonCount(0, 'data')->assertJsonPath('meta.unread_count', 0);
        Sanctum::actingAs($this->owner);
        $response = $this->getJson('/api/notifications?status=unread&per_page=1')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('meta.total', 2)->assertJsonPath('meta.unread_count', 2)
            ->assertJsonPath('data.0.type', 'message_received')->assertJsonPath('data.0.data.conversation_id', $chat)
            ->assertJsonPath('data.0.data.actor_id', $this->buyer->id)->assertJsonPath('data.0.is_read', false);
        $id = $response->json('data.0.id');
        $this->assertStringNotContainsString('Rahasia chat', $response->getContent());
        Sanctum::actingAs($this->other);
        $this->patchJson("/api/notifications/$id/read")->assertNotFound();
        $this->patchJson('/api/notifications/read-all')->assertOk()->assertJsonPath('data.marked_count', 0);
        Sanctum::actingAs($this->owner);
        $this->patchJson("/api/notifications/$id/read")->assertOk()->assertJsonPath('data.is_read', true);
        $this->patchJson("/api/notifications/$id/read")->assertOk();
        $this->getJson('/api/notifications?status=read')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.unread_count', 1);
        $this->patchJson('/api/notifications/read-all')->assertOk()->assertJsonPath('data.marked_count', 1);
        $this->patchJson('/api/notifications/read-all')->assertOk()->assertJsonPath('data.marked_count', 0);
        $this->getJson('/api/notifications?status=unread')->assertOk()->assertJsonCount(0, 'data')->assertJsonPath('meta.unread_count', 0);
        $this->getJson('/api/notifications?status=invalid')->assertUnprocessable();
    }

    public function test_offer_and_cod_notifications_are_created_only_for_valid_actions(): void
    {
        Sanctum::actingAs($this->buyer);
        $chat = $this->postJson('/api/conversations', ['listing_id' => $this->listing->id])->assertCreated()->json('data.id');
        $offer = $this->postJson("/api/conversations/$chat/offers", ['price' => 25000])->assertCreated()->json('data.id');
        $this->postJson("/api/offers/$offer/accept")->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/notifications')->assertOk()->assertJsonPath('data.0.type', 'offer_received')
            ->assertJsonPath('data.0.data.offer_id', $offer);
        $this->postJson("/api/offers/$offer/reject")->assertOk();
        Sanctum::actingAs($this->buyer);
        $this->getJson('/api/notifications')->assertOk()->assertJsonPath('data.0.type', 'offer_rejected');
        $offer = $this->postJson("/api/conversations/$chat/offers", ['price' => 30000])->assertCreated()->json('data.id');
        Sanctum::actingAs($this->owner);
        $this->postJson("/api/offers/$offer/accept")->assertOk();
        $this->postJson("/api/offers/$offer/accept")->assertConflict();
        Sanctum::actingAs($this->buyer);
        $this->getJson('/api/notifications')->assertOk()->assertJsonPath('data.0.type', 'offer_accepted');
        $schedule = ['place' => 'Kampus', 'scheduled_at' => now()->addDay()->toIso8601String()];
        $cod = $this->postJson("/api/conversations/$chat/cod-proposals", $schedule)->assertCreated()->json('data.id');
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/notifications')->assertOk()->assertJsonPath('data.0.type', 'cod_proposed');
        $this->postJson("/api/cod-proposals/$cod/reject")->assertOk();
        Sanctum::actingAs($this->buyer);
        $this->getJson('/api/notifications')->assertOk()->assertJsonPath('data.0.type', 'cod_rejected');
        $cod = $this->postJson("/api/conversations/$chat/cod-proposals", $schedule)->assertCreated()->json('data.id');
        Sanctum::actingAs($this->owner);
        $this->postJson("/api/cod-proposals/$cod/approve")->assertOk();
        $this->postJson("/api/cod-proposals/$cod/approve")->assertConflict();
        Sanctum::actingAs($this->buyer);
        $this->getJson('/api/notifications')->assertOk()->assertJsonCount(4, 'data')
            ->assertJsonPath('data.0.type', 'cod_approved')
            ->assertJsonPath('data.0.data.cod_proposal_id', $cod)
            ->assertJsonPath('data.0.data.context_status', 'completed');
        $this->postJson("/api/conversations/$chat/messages", ['body' => 'Tidak boleh'])->assertConflict();
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/notifications')->assertOk()->assertJsonCount(4, 'data');
        Sanctum::actingAs($this->other);
        $this->getJson('/api/notifications')->assertOk()->assertJsonCount(0, 'data');
        $this->assertDatabaseCount('in_app_notifications', 8);
    }
}
