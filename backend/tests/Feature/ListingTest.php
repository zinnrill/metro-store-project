<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Listing;
use App\Models\User;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CategorySeeder::class);
        Storage::fake('public');
    }

    private function user(): User
    {
        return User::factory()->create()->refresh();
    }

    private function payload(array $overrides = []): array
    {
        return array_replace([
            'title' => 'Buku Kalkulus',
            'type' => 'goods',
            'category' => 'Buku',
            'condition' => 'Bekas · Baik',
            'price' => '120000',
            'description' => 'Buku bekas lengkap.',
            'photo' => UploadedFile::fake()->image('buku.jpg'),
        ], $overrides);
    }

    private function listing(User $owner, array $overrides = []): Listing
    {
        $listing = new Listing(array_replace([
            'category_id' => Category::where('name', 'Buku')->firstOrFail()->id,
            'title' => 'Buku Kalkulus',
            'description' => 'Buku bekas lengkap.',
            'price' => 120000,
            'condition' => 'Bekas · Baik',
        ], $overrides));
        $listing->user_id = $owner->id;
        $listing->status = Listing::STATUS_AVAILABLE;
        $listing->save();

        return $listing;
    }

    public function test_all_routes_require_authentication(): void
    {
        $this->getJson('/api/listings')->assertUnauthorized();
        $this->getJson('/api/listings/1')->assertUnauthorized();
        $this->getJson('/api/me/listings')->assertUnauthorized();
        $this->postJson('/api/listings', [])->assertUnauthorized();
        $this->putJson('/api/listings/1', [])->assertUnauthorized();
        $this->deleteJson('/api/listings/1')->assertUnauthorized();
    }

    public function test_create_goods_listing_with_photo_and_server_owned_fields(): void
    {
        $user = $this->user();
        $other = $this->user();
        Sanctum::actingAs($user);
        $response = $this->withHeader('Accept', 'application/json')->post('/api/listings',
            $this->payload(['user_id' => $other->id, 'status' => 'completed']))
            ->assertCreated()
            ->assertJsonPath('data.price', 120000)
            ->assertJsonPath('data.type', 'goods')
            ->assertJsonPath('data.category', 'Buku')
            ->assertJsonPath('data.condition', 'Baik')
            ->assertJsonPath('data.category_id', Category::where('name', 'Buku')->firstOrFail()->id)
            ->assertJsonPath('data.status', 'available')
            ->assertJsonPath('data.seller.id', $user->id);
        $listing = Listing::findOrFail($response->json('data.id'));
        $this->assertEquals($user->id, $listing->user_id);
        Storage::disk('public')->assertExists($listing->images()->firstOrFail()->image_path);
        $this->assertNotEmpty($response->json('data.photo_url'));
        $this->assertStringNotContainsString($user->email, $response->getContent());
    }

    public function test_create_service_without_condition_or_photo(): void
    {
        Sanctum::actingAs($this->user());
        $this->postJson('/api/listings', [
            'title' => 'Jasa desain', 'type' => 'service', 'category' => 'Desain',
            'price' => 0, 'description' => 'Jasa desain poster.', 'service_terms' => 'Dua revisi.',
        ])->assertCreated()->assertJsonPath('data.condition', null)
            ->assertJsonPath('data.photo_url', null)->assertJsonPath('data.price', 0);
    }

    public function test_invalid_price_category_and_photo_are_rejected(): void
    {
        Sanctum::actingAs($this->user());
        $this->withHeader('Accept', 'application/json')->post('/api/listings', $this->payload(['price' => '-1']))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['price']]);
        $this->withHeader('Accept', 'application/json')->post('/api/listings', $this->payload(['category' => 'Desain']))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['category']]);
        $this->withHeader('Accept', 'application/json')->post('/api/listings', $this->payload(['photo' => null]))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['photo']]);
        $this->withHeader('Accept', 'application/json')->post('/api/listings', $this->payload(['price' => '1.25']))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['price']]);
        $this->assertDatabaseCount('listings', 0);
    }

    public function test_search_filters_and_pagination_exclude_completed_and_deleted(): void
    {
        $owner = $this->user();
        $cheap = $this->listing($owner, ['title' => 'Buku 100% lengkap', 'price' => 20000]);
        $expensive = $this->listing($owner, ['title' => 'Buku mahal', 'price' => 50000]);
        $completed = $this->listing($owner, ['title' => 'Buku selesai', 'price' => 10000]);
        $completed->status = Listing::STATUS_COMPLETED;
        $completed->save();
        $this->listing($owner, ['title' => 'Buku dihapus'])->delete();
        Sanctum::actingAs($this->user());
        $this->getJson('/api/listings?search=Buku&type=goods&min_price=0&max_price=90000&sort=cheapest&per_page=1')
            ->assertOk()->assertJsonPath('data.0.id', $cheap->id)->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 1);
        $this->getJson('/api/listings?sort=priciest&condition=Baik')->assertOk()->assertJsonPath('data.0.id', $expensive->id);
        $this->getJson('/api/listings?search=%25')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $cheap->id);
        $this->getJson('/api/listings?min_price=100&max_price=10')->assertUnprocessable();
        $this->getJson('/api/listings?per_page=101')->assertUnprocessable();
        $this->getJson('/api/listings/'.$expensive->id)->assertOk();
        $this->getJson('/api/listings/'.$completed->id)->assertNotFound();
    }

    public function test_my_listings_include_only_owner_and_completed_items(): void
    {
        $owner = $this->user();
        $mine = $this->listing($owner);
        $mine->status = Listing::STATUS_COMPLETED;
        $mine->save();
        $this->listing($this->user());
        Sanctum::actingAs($owner);
        $this->getJson('/api/me/listings?status=completed')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $mine->id);
        $this->getJson('/api/listings/'.$mine->id)->assertOk();
    }

    public function test_other_user_cannot_update_or_delete_listing(): void
    {
        $listing = $this->listing($this->user());
        Sanctum::actingAs($this->user());
        $this->putJson('/api/listings/'.$listing->id, ['title' => 'Tidak sah'])->assertForbidden();
        $this->deleteJson('/api/listings/'.$listing->id)->assertForbidden();
        $this->assertSame('Buku Kalkulus', $listing->fresh()->title);
    }

    public function test_owner_can_update_and_replace_photo_then_soft_delete(): void
    {
        $owner = $this->user();
        Sanctum::actingAs($owner);
        $id = $this->withHeader('Accept', 'application/json')
            ->post('/api/listings', $this->payload())->assertCreated()->json('data.id');
        $listing = Listing::findOrFail($id);
        $old = $listing->images()->firstOrFail()->image_path;
        $this->putJson('/api/listings/'.$id, ['price' => 90000, 'title' => 'Baru', 'status' => 'completed'])
            ->assertOk()->assertJsonPath('data.price', 90000)->assertJsonPath('data.status', 'available');
        $this->withHeader('Accept', 'application/json')->post('/api/listings/'.$id, [
            '_method' => 'PUT', 'photo' => UploadedFile::fake()->image('baru.jpg'),
        ])->assertOk();
        $new = $listing->images()->firstOrFail()->image_path;
        $this->assertNotSame($old, $new);
        $this->assertCount(1, $listing->images()->get());
        Storage::disk('public')->assertMissing($old);
        Storage::disk('public')->assertExists($new);
        $this->deleteJson('/api/listings/'.$id)->assertNoContent();
        $this->assertSoftDeleted('listings', ['id' => $id]);
        Storage::disk('public')->assertExists($new);
        $this->getJson('/api/listings/'.$id)->assertNotFound();
    }

    public function test_completed_cannot_be_edited_but_owner_can_delete_and_suspended_cannot_browse(): void
    {
        $owner = $this->user();
        $listing = $this->listing($owner);
        $listing->status = Listing::STATUS_COMPLETED;
        $listing->save();
        Sanctum::actingAs($owner);
        $this->putJson('/api/listings/'.$listing->id, ['title' => 'Baru'])->assertConflict();
        $this->deleteJson('/api/listings/'.$listing->id)->assertNoContent();
        $this->assertSoftDeleted('listings', ['id' => $listing->id]);

        $owner->status = User::STATUS_SUSPENDED;
        $owner->save();
        Sanctum::actingAs($owner);
        $this->getJson('/api/listings')->assertForbidden();
        $this->getJson('/api/me/listings')->assertForbidden();
    }

    public function test_category_id_is_supported_and_must_match_type_and_name(): void
    {
        Sanctum::actingAs($this->user());
        $goods = Category::where('name', 'Buku')->firstOrFail();
        $service = Category::where('name', 'Desain')->firstOrFail();
        $response = $this->withHeader('Accept', 'application/json')->post('/api/listings',
            $this->payload(['category' => null, 'category_id' => $goods->id, 'condition' => 'Layak']))
            ->assertCreated()->assertJsonPath('data.category_id', $goods->id)
            ->assertJsonPath('data.condition', 'Layak');
        $id = $response->json('data.id');
        $this->putJson('/api/listings/'.$id, ['category_id' => $goods->id, 'condition' => 'Baik'])
            ->assertOk()->assertJsonPath('data.condition', 'Baik');
        $this->putJson('/api/listings/'.$id, ['category_id' => $service->id])
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['category_id']]);
        $this->withHeader('Accept', 'application/json')->post('/api/listings',
            $this->payload(['category_id' => $service->id]))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['category_id']]);
    }

    public function test_description_maximum_is_5000_characters(): void
    {
        Sanctum::actingAs($this->user());
        $this->withHeader('Accept', 'application/json')->post('/api/listings',
            $this->payload(['description' => str_repeat('a', 5001)]))
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['description']]);
        $id = $this->withHeader('Accept', 'application/json')->post('/api/listings',
            $this->payload(['description' => str_repeat('a', 5000)]))->assertCreated()->json('data.id');
        $this->putJson('/api/listings/'.$id, ['description' => str_repeat('a', 5001)])
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['description']]);
    }
}
