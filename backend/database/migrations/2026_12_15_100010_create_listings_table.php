<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// ERD v2.0: listings. status bernilai available atau completed (bukan active) sesuai Kontrak API; service_terms ditambahkan untuk jasa.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('category_id')->constrained();
            $table->string('title', 150);
            $table->text('description');
            $table->decimal('price', 15, 2);
            $table->string('condition', 30)->nullable(); // Baik atau Layak; hanya barang
            $table->boolean('is_negotiable')->default(true);
            $table->text('service_terms')->nullable(); // hanya jasa
            $table->string('status', 20)->default('available'); // available, completed
            $table->timestamps();
            $table->softDeletes();

            $table->index(['category_id', 'status'], 'idx_listing_category_status');
            $table->index(['user_id', 'status'], 'idx_listing_user_status');
            $table->index(['status', 'created_at'], 'idx_listing_status_date');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE listings ADD CONSTRAINT listings_price_non_negative CHECK (price >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('listings');
    }
};
