<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('conversation_participants', function (Blueprint $table) {
            // Cursor internal; 0 (atau null sebelum dibaca) berarti belum ada pesan terbaca.
            $table->unsignedBigInteger('last_read_message_id')->nullable();
        });

        // Pertahankan riwayat baca yang sudah ada sebelum migration ini.
        DB::table('conversation_participants')->whereNotNull('last_read_at')->update([
            'last_read_message_id' => DB::raw('COALESCE((SELECT MAX(messages.id) FROM messages WHERE messages.conversation_id = conversation_participants.conversation_id AND messages.created_at <= conversation_participants.last_read_at), 0)'),
        ]);
    }

    public function down(): void
    {
        Schema::table('conversation_participants', function (Blueprint $table) {
            $table->dropColumn('last_read_message_id');
        });
    }
};
