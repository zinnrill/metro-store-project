<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ERD v2.0: student_profiles. Kolom note, experiences, terms_accepted_at ditambahkan sesuai Kontrak API (formulir registrasi).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained();
            $table->foreignId('study_program_id')->constrained();
            $table->string('nim', 30)->unique();
            $table->smallInteger('admission_year')->nullable();
            $table->text('bio')->nullable();
            $table->string('avatar', 255)->nullable();
            $table->string('verification_status', 20)->default('pending'); // pending, verified, rejected
            $table->timestamp('verified_at')->nullable();
            $table->json('privacy_settings')->nullable();
            // Tambahan dari Kontrak API:
            $table->text('note')->nullable();
            $table->json('experiences')->nullable(); // larik teks, contoh: ["Panitia LKMM"]
            $table->timestamp('terms_accepted_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_profiles');
    }
};
