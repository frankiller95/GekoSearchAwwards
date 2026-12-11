<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Risa del año', 'slug' => 'risa-del-ano'],
            ['name' => 'Vejiga inquieta', 'slug' => 'vejiga-inquieta'],
            ['name' => 'Apetito voraz', 'slug' => 'apetito-voraz'],
            ['name' => 'Salud de cristal', 'slug' => 'salud-de-cristal'],
            ['name' => 'Espíritu protector', 'slug' => 'espiritu-protector'],
        ];

        foreach ($categories as $index => $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                ['name' => $category['name'], 'sort_order' => $index + 1, 'is_active' => true],
            );
        }
    }
}
