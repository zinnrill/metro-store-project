<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Jalankan: php artisan db:seed  (aman diulang, tidak membuat data ganda). */
    public function run(): void
    {
        $this->call([
            FacultySeeder::class,
            OrganizationSeeder::class,
            CategorySeeder::class,
            DemoUserSeeder::class,
            DemoContentSeeder::class,
        ]);
    }
}
