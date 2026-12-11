<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

/**
 * Nominados de prueba (solo para desarrollo local).
 * Reemplázalos por los reales antes de ir a producción.
 */
class NomineeSeeder extends Seeder
{
    public function run(): void
    {
        Category::all()->each(function (Category $category) {
            if ($category->nominees()->exists()) {
                return;
            }

            foreach (range(1, 4) as $i) {
                $category->nominees()->create([
                    'name' => "Nominado {$i}",
                    'description' => "Nominado de prueba para {$category->name}.",
                    'sort_order' => $i,
                ]);
            }
        });
    }
}
