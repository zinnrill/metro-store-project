<?php

namespace Database\Seeders;

use App\Models\Organization;
use Illuminate\Database\Seeder;

/** Sumber: MOBILE APP/lib/unand_data.dart. */
class OrganizationSeeder extends Seeder
{
    private const NAMES = [
        'MPM KM UNAND', 'BEM KM UNAND', 'UKPM Genta Andalas', 'UKS', 'FKI Rabbani', 'AIESEC', 'UKO', 'Menwa',
        'Pramuka', 'MAPALA', 'Pandekar', 'Neo Telemetri', 'PHP', 'KSR PMI', 'KOPMA', 'Andalas Sinematografi',
        'Penalaran', 'PIKA', 'PIKMAG', 'HIPMI PT', 'KOSBEMA', 'ADS',
    ];

    private const INFO = [
        'MPM KM UNAND' => 'Majelis Permusyawaratan Mahasiswa Keluarga Mahasiswa Universitas Andalas',
        'BEM KM UNAND' => 'Badan Eksekutif Mahasiswa Keluarga Mahasiswa Universitas Andalas',
        'UKPM Genta Andalas' => 'Unit Kegiatan Pers Mahasiswa Genta Andalas',
        'UKS' => 'Unit Kegiatan Seni',
        'UKO' => 'Unit Kegiatan Olahraga',
        'Menwa' => 'Resimen Mahasiswa',
        'KSR PMI' => 'Korps Sukarela Palang Merah Indonesia',
        'KOPMA' => 'Koperasi Mahasiswa',
    ];

    public function run(): void
    {
        foreach (self::NAMES as $name) {
            Organization::query()->firstOrCreate(['name' => $name], ['description' => self::INFO[$name] ?? null]);
        }
    }
}
