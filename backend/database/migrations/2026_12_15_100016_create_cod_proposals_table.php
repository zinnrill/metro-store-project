<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Tabel baru (Kontrak API, K2). status: pending, accepted, rejected, countered.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cod_proposals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversation_id')->constrained();
            $table->foreignId('proposer_id')->constrained('users');
            $table->string('place', 255);
            $table->timestamp('scheduled_at');
            $table->string('note', 500)->nullable();
            $table->string('status', 20)->default('pending');
            $table->timestamps();

            $table->index(['conversation_id', 'status'], 'idx_cod_conversation_status');
            $table->index('scheduled_at', 'idx_cod_scheduled_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cod_proposals');
    }
};
