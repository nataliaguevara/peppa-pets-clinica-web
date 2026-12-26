<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductCatalogSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['Pastilla antipulgas (5–10 kg)', 50],
            ['Pastilla antipulgas (10–20 kg)', 60],
            ['Pastilla antipulgas (20–40 kg)', 70],
        ] as [$name, $publishedPrice]) {
            Product::query()->firstOrCreate(['name' => $name], [
                'sku' => null,
                'category' => 'Antipulgas',
                'description' => 'Publicación de TikTok: cobertura anunciada de 1 mes contra pulgas/ácaros/garrapatas. Precio publicado S/ '.$publishedPrice.'. Tarifa y presentación pendientes de confirmar; registro inactivo y sin stock.',
                'price' => $publishedPrice,
                'stock_quantity' => 0,
                'minimum_stock' => 0,
                'active' => false,
            ]);
        }
    }
}
