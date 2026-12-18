<?php

namespace Tests\Feature;

use App\Models\CodProposal;
use App\Models\Listing;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class BackendBConcurrencyTest extends TestCase
{
    use DatabaseMigrations;

    public function test_only_one_cod_can_be_approved_concurrently_for_one_listing(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            $this->markTestSkipped('Menggunakan dua koneksi MySQL yang nyata.');
        }

        $this->seed(DatabaseSeeder::class);
        $listing = Listing::available()->firstOrFail();
        $owner = $listing->user;
        $proposals = [];
        foreach (User::factory()->count(2)->create() as $buyer) {
            Sanctum::actingAs($buyer->refresh());
            $chat = $this->postJson('/api/conversations', ['listing_id' => $listing->id])->assertCreated()->json('data.id');
            $offer = $this->postJson("/api/conversations/$chat/offers", ['price' => 1000])->assertCreated()->json('data.id');
            Sanctum::actingAs($owner);
            $this->postJson("/api/offers/$offer/accept")->assertOk();
            Sanctum::actingAs($buyer);
            $proposals[] = $this->postJson("/api/conversations/$chat/cod-proposals", [
                'place' => 'Kampus', 'scheduled_at' => now()->addDay()->toIso8601String(),
            ])->assertCreated()->json('data.id');
        }

        // Tahan row konteks sampai kedua proses independen siap bersaing.
        $workers = [];
        DB::beginTransaction();
        try {
            Listing::whereKey($listing->id)->lockForUpdate()->firstOrFail();
            foreach ($proposals as $id) {
                $worker = new Process([PHP_BINARY, base_path('tests/Support/approve-cod.php'), (string) $owner->id, (string) $id], base_path());
                $worker->setTimeout(30);
                $worker->start();
                $workers[] = $worker;
            }
            foreach ($workers as $worker) {
                $this->assertTrue($worker->waitUntil(fn ($type, $output) => str_contains($output, 'ready')), $worker->getErrorOutput());
            }
        } finally {
            DB::commit();
        }

        $statuses = [];
        try {
            foreach ($workers as $worker) {
                $worker->wait();
                $this->assertTrue($worker->isSuccessful(), $worker->getErrorOutput());
                $statuses[] = (int) trim(str_replace('ready', '', $worker->getOutput()));
            }
        } finally {
            foreach ($workers as $worker) {
                if ($worker->isRunning()) {
                    $worker->stop();
                }
            }
        }

        sort($statuses);
        $this->assertSame([200, 409], $statuses);
        $this->assertSame(1, CodProposal::whereIn('id', $proposals)->where('status', 'accepted')->count());
        $this->assertSame('completed', $listing->refresh()->status);
    }
}
