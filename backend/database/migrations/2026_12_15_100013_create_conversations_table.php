<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// ERD v2.0: conversations + agreed_price (Kontrak API). Tepat satu konteks: listing_id atau need_request_id.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('listing_id')->nullable()->constrained();
            $table->foreignId('need_request_id')->nullable()->constrained();
            $table->char('conversation_key', 64)->unique(); // SHA-256 ID peserta terurut + tipe dan ID konteks
            $table->decimal('agreed_price', 15, 2)->nullable(); // terisi saat penawaran diterima
            $table->timestamps();
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE conversations ADD CONSTRAINT conversations_exactly_one_context CHECK ((listing_id IS NULL) <> (need_request_id IS NULL))');
        }

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE conversations ADD CONSTRAINT conversations_agreed_price_positive CHECK (agreed_price IS NULL OR agreed_price > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('conversations');
    }
};
