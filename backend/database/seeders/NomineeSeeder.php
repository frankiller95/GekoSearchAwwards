<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

/**
 * Nominados oficiales por categoría.
 * Las fotos viven en el frontend: frontend/public/nominados/{archivo}.webp
 *
 * Es idempotente: se puede volver a ejecutar para sincronizar la lista.
 * Los nominados que ya no estén en la lista se eliminan (junto con sus votos).
 */
class NomineeSeeder extends Seeder
{
    /** Nombre => archivo de foto (null = sin foto, se muestran iniciales). */
    private const PHOTOS = [
        'Isabella Correa' => 'isabella-correa',
        'Isabella Bernal' => 'isabella-bernal',
        'Daniela López' => 'daniela-lopez',
        'Agustín Rentería' => 'agustin-renteria',
        'Samuel Chica' => 'samuel-chica',
        'Edinson Tayakee' => 'edinson-tayakee',
        'Shelsin Tabares' => 'shelsin-tabares',
        'Brenda Echeverry' => 'brenda-echeverry',
        'Esteban Martínez' => 'esteban-martinez',
        'Sebastián Córdoba' => 'sebastian-cordoba',
        'John Caicedo' => 'john-caicedo',
        'Marcela Barona' => 'marcela-barona',
        'Marleny Londoño' => 'marleny-londono',
        'Fernando Barona' => 'fernando-barona',
        'Brenda Sáenz' => 'brenda-saenz',
    ];

    private const NOMINEES = [
        'risa-del-ano' => ['Isabella Correa', 'Isabella Bernal', 'Daniela López', 'Agustín Rentería'],
        'vejiga-inquieta' => ['Samuel Chica', 'Daniela López', 'Edinson Tayakee', 'Shelsin Tabares'],
        'apetito-voraz' => ['Brenda Echeverry', 'Esteban Martínez', 'Sebastián Córdoba', 'John Caicedo'],
        'salud-de-cristal' => ['Sebastián Córdoba', 'Samuel Chica', 'Isabella Bernal', 'Marcela Barona'],
        'espiritu-protector' => ['Marcela Barona', 'Marleny Londoño', 'Fernando Barona', 'Brenda Sáenz'],
    ];

    public function run(): void
    {
        foreach (self::NOMINEES as $slug => $names) {
            $category = Category::where('slug', $slug)->firstOrFail();

            foreach ($names as $index => $name) {
                $photo = self::PHOTOS[$name] ?? null;

                $category->nominees()->updateOrCreate(
                    ['name' => $name],
                    [
                        'photo_url' => $photo ? "/nominados/{$photo}.webp" : null,
                        'sort_order' => $index + 1,
                    ],
                );
            }

            $category->nominees()->whereNotIn('name', $names)->delete();
        }
    }
}
