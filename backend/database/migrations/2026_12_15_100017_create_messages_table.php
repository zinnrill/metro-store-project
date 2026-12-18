<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ERD v2.0: messages + offer_id, cod_proposal_id (Kontrak API). sender_id boleh kosong untuk pesan system (perbedaan dari ERD).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversation_id')->constrained();
            $table->foreignId('sender_id')->nullable()->constrained('users'); // kosong = pesan system
            $table->string('message_type', 20)->default('text'); // text, offer, cod, system
            $table->text('body')->nullable();
            $table->string('attachment_path', 255)->nullable();
            $table->foreignId('offer_id')->nullable()->constrained('offers');
            $table->foreignId('cod_proposal_id')->nullable()->constrained('cod_proposals');
            $table->timestamps();

            $table->index(['conversation_id', 'created_at'], 'idx_message_conversation_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
