<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

/** Sumber: MOBILE APP/lib/data.dart (goodsCategories dan serviceCategories). */
class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $goods = ['Elektronik', 'Buku', 'Laptop', 'Furnitur', 'Lainnya'];
        $services = ['Fotografi', 'Pengetikan', 'Desain', 'Editing Video', 'Lainnya'];

        foreach ($goods as $name) {
            Category::query()->firstOrCreate(['name' => $name, 'type' => Category::TYPE_GOODS]);
        }

        foreach ($services as $name) {
            Category::query()->firstOrCreate(['name' => $name, 'type' => Category::TYPE_SERVICE]);
        }
    }
}
