<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Tabel baru (Kontrak API, K1). status: pending, accepted, rejected, countered.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversation_id')->constrained();
            $table->foreignId('sender_id')->constrained('users');
            $table->decimal('price', 15, 2);
            $table->string('message', 500)->nullable();
            $table->string('status', 20)->default('pending');
            $table->timestamps();

            $table->index(['conversation_id', 'status'], 'idx_offer_conversation_status');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE offers ADD CONSTRAINT offers_price_positive CHECK (price > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('offers');
    }
};
