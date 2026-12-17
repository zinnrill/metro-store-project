<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// DITUNDA: laporan. Tepat satu sasaran laporan.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reporter_id')->constrained('users');
            $table->foreignId('reported_user_id')->nullable()->constrained('users');
            $table->foreignId('listing_id')->nullable()->constrained();
            $table->foreignId('need_request_id')->nullable()->constrained();
            $table->text('reason');
            $table->string('status', 20)->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE reports ADD CONSTRAINT reports_exactly_one_target CHECK ((reported_user_id IS NOT NULL) + (listing_id IS NOT NULL) + (need_request_id IS NOT NULL) = 1)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
