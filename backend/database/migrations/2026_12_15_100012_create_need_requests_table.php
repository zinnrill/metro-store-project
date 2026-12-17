<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// ERD v2.0: need_requests + kolom Kontrak API (deadline, service_type, duration, needed_at, photo_path). status: open, fulfilled, closed.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('need_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('category_id')->constrained();
            $table->string('title', 150);
            $table->text('description');
            $table->decimal('budget', 15, 2)->nullable(); // acuan, bukan batas
            $table->timestamp('deadline');
            $table->string('service_type', 100)->nullable(); // hanya jasa
            $table->string('duration', 100)->nullable(); // hanya jasa
            $table->timestamp('needed_at')->nullable(); // hanya jasa
            $table->string('photo_path', 255)->nullable();
            $table->string('status', 20)->default('open');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'created_at'], 'idx_need_status_date');
            $table->index(['user_id', 'status'], 'idx_need_user_status');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE need_requests ADD CONSTRAINT need_requests_budget_non_negative CHECK (budget IS NULL OR budget >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('need_requests');
    }
};
