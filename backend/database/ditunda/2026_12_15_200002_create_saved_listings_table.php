<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// DITUNDA: favorit.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saved_listings', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained();
            $table->foreignId('listing_id')->constrained();
            $table->timestamp('created_at')->useCurrent();

            $table->primary(['user_id', 'listing_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saved_listings');
    }
};
