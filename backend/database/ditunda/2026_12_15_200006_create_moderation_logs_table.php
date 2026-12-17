<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// DITUNDA: log moderasi (hanya tambah, tanpa ubah). Tepat satu sasaran.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('moderation_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admin_id')->constrained('users');
            $table->foreignId('report_id')->nullable()->constrained('reports');
            $table->foreignId('target_user_id')->nullable()->constrained('users');
            $table->foreignId('listing_id')->nullable()->constrained();
            $table->foreignId('need_request_id')->nullable()->constrained();
            $table->string('action', 50);
            $table->text('reason');
            $table->timestamp('created_at')->useCurrent();
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE moderation_logs ADD CONSTRAINT moderation_logs_exactly_one_target CHECK ((target_user_id IS NOT NULL) + (listing_id IS NOT NULL) + (need_request_id IS NOT NULL) = 1)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('moderation_logs');
    }
};
