<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Listing;
use App\Models\NeedRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;

/**
 * Iklan dan kebutuhan contoh, sama dengan data contoh di prototype dan aplikasi mobile
 * (MOBILE APP/lib/data.dart). Tanpa foto, jadi photo_url bernilai null.
 */
class DemoContentSeeder extends Seeder
{
    public function run(): void
    {
        Model::unguarded(function () {
            $this->listings();
            $this->needs();
        });
    }

    private function listings(): void
    {
        $service = Category::TYPE_SERVICE;
        $goods = Category::TYPE_GOODS;

        // [penjual, judul, kategori, tipe, harga, kondisi, deskripsi]
        $rows = [
            ['Fikri M.', 'Jasa Fotografi Kegiatan', 'Fotografi', $service, 250000, null, 'Dokumentasi acara kampus, hasil 100+ foto edit.'],
            ['Nia S.', 'Jasa Pengetikan dan Layout Skripsi', 'Pengetikan', $service, 25000, null, 'Pengetikan rapi dan layout sesuai panduan.'],
            ['Rara L.', 'Jasa Desain Poster Kegiatan', 'Desain', $service, 75000, null, 'Desain poster acara, maksimal 2x revisi.'],
            ['Dimas A.', 'Headset Gaming', 'Elektronik', $goods, 120000, 'Bekas · Baik', 'Suara jernih, mikrofon normal.'],
            ['Tika N.', 'Buku Kalkulus Edisi 9', 'Buku', $goods, 150000, 'Bekas · Layak', 'Halaman lengkap, sedikit coretan.'],
            ['Bima P.', 'Kalkulator Casio FX-991EX', 'Elektronik', $goods, 310000, 'Bekas · Baik', 'Kondisi mulus, tombol normal.'],
            ['Dimas A.', 'Laptop Asus Vivobook', 'Laptop', $goods, 4500000, 'Bekas · Baik', 'Lancar untuk kuliah, charger lengkap.'],
            ['Sari W.', 'Kursi Belajar', 'Furnitur', $goods, 150000, 'Bekas · Baik', 'Kursi putar, masih nyaman.'],
        ];

        foreach ($rows as [$seller, $title, $category, $type, $price, $condition, $description]) {
            $user = User::query()->where('name', $seller)->firstOrFail();

            Listing::query()->firstOrCreate(
                ['user_id' => $user->id, 'title' => $title],
                [
                    'category_id' => Category::query()->where('name', $category)->where('type', $type)->firstOrFail()->id,
                    'description' => $description,
                    'price' => $price,
                    'condition' => $condition,
                    'is_negotiable' => true,
                    'status' => Listing::STATUS_AVAILABLE,
                    'created_at' => '2026-11-28 03:00:00',
                    'updated_at' => '2026-11-28 03:00:00',
                ]
            );
        }
    }

    private function needs(): void
    {
        $service = Category::TYPE_SERVICE;
        $goods = Category::TYPE_GOODS;

        // [pemohon, judul, kategori, tipe, anggaran, tenggat, deskripsi, jenis jasa]
        $rows = [
            ['Citra Lestari', 'Printer Bekas (Canon G2010)', 'Elektronik', $goods, 500000, '2026-12-15 00:00:00', 'Mencari printer tinta bekas yang masih normal untuk cetak tugas.', null],
            ['Rara Isabela', 'Editor Video untuk Vlog Wisuda', 'Editing Video', $service, 400000, '2026-12-20 00:00:00', 'Butuh editor untuk vlog wisuda durasi 5 menit.', 'Editing Video'],
            ['Ahmad F.', 'Laptop untuk Kuliah', 'Laptop', $goods, 5000000, '2026-12-30 00:00:00', 'Laptop RAM minimal 8GB untuk kuliah dan coding.', null],
        ];

        foreach ($rows as [$requester, $title, $category, $type, $budget, $deadline, $description, $serviceType]) {
            $user = User::query()->where('name', $requester)->firstOrFail();

            NeedRequest::query()->firstOrCreate(
                ['user_id' => $user->id, 'title' => $title],
                [
                    'category_id' => Category::query()->where('name', $category)->where('type', $type)->firstOrFail()->id,
                    'description' => $description,
                    'budget' => $budget,
                    'deadline' => $deadline,
                    'service_type' => $serviceType,
                    'status' => NeedRequest::STATUS_OPEN,
                    'created_at' => '2026-12-10 02:00:00',
                    'updated_at' => '2026-12-10 02:00:00',
                ]
            );
        }
    }
}
