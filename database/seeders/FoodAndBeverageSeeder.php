<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\StoreSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class FoodAndBeverageSeeder extends Seeder
{
    public function run(): void
    {
        $currencyConfig = class_exists(StoreSetting::class)
            ? StoreSetting::getCurrencyConfig()
            : ['base_currency' => 'USD'];

        $isIdrBase = strtoupper($currencyConfig['base_currency'] ?? 'USD') === 'IDR';

        $hasCategorySlug = Schema::hasColumn('categories', 'slug');
        $hasCategoryDesc = Schema::hasColumn('categories', 'description');
        $hasProductSlug = Schema::hasColumn('products', 'slug');
        $hasProductSku = Schema::hasColumn('products', 'sku');

        $catalog = [
            [
                'category' => 'Coffee & Espresso',
                'description' => 'Single-origin espresso, milk-based coffee, and signature cold brews.',
                'items' => [
                    ['name' => 'Espresso Single Shot', 'desc' => 'Rich single-shot house blend espresso with thick crema.', 'usd' => 1.50, 'stock' => 45],
                    ['name' => 'Double Espresso Doppio', 'desc' => 'Bold double-shot extraction for pure coffee lovers.', 'usd' => 2.00, 'stock' => 40],
                    ['name' => 'Classic Americano', 'desc' => 'Double espresso topped with hot filtered water.', 'usd' => 2.20, 'stock' => 50],
                    ['name' => 'Iced Long Black', 'desc' => 'Chilled water poured over ice with fresh espresso float.', 'usd' => 2.40, 'stock' => 48],
                    ['name' => 'Caffè Latte', 'desc' => 'Velvety steamed milk balanced with smooth espresso.', 'usd' => 2.80, 'stock' => 35],
                    ['name' => 'Cappuccino', 'desc' => 'Equal parts espresso, steamed milk, and dense microfoam.', 'usd' => 2.80, 'stock' => 32],
                    ['name' => 'Caramel Macchiato', 'desc' => 'Vanilla-infused milk marked with espresso and caramel drizzle.', 'usd' => 3.40, 'stock' => 28],
                    ['name' => 'Vanilla Sweet Cream Cold Brew', 'desc' => '16-hour steeped cold brew topped with house vanilla cream.', 'usd' => 3.20, 'stock' => 20],
                    ['name' => 'Es Kopi Susu Gula Aren', 'desc' => 'Signature iced milk coffee sweetened with organic palm sugar.', 'usd' => 2.50, 'stock' => 60],
                    ['name' => 'Hazelnut Mocha', 'desc' => 'Dark cocoa, roasted hazelnut syrup, espresso, and steamed milk.', 'usd' => 3.50, 'stock' => 4],
                ],
            ],
            [
                'category' => 'Non-Coffee & Tea',
                'description' => 'Artisanal Japanese tea lattes, chocolate blends, and brewed iced teas.',
                'items' => [
                    ['name' => 'Uji Matcha Latte', 'desc' => 'Ceremonial-grade Kyoto matcha whisked with creamy milk.', 'usd' => 3.30, 'stock' => 30],
                    ['name' => 'Roasted Hojicha Latte', 'desc' => 'Nutty roasted green tea latte with subtle caramel notes.', 'usd' => 3.30, 'stock' => 25],
                    ['name' => 'Belgian Dark Chocolate', 'desc' => 'Rich 70% Belgian cocoa blended with velvety fresh milk.', 'usd' => 3.20, 'stock' => 34],
                    ['name' => 'Red Velvet Latte', 'desc' => 'Creamy cocoa velvet beverage topped with light milk foam.', 'usd' => 3.10, 'stock' => 22],
                    ['name' => 'Taro Velvet Milk', 'desc' => 'Sweet purple taro root blended smoothly with chilled milk.', 'usd' => 2.90, 'stock' => 26],
                    ['name' => 'Thai Milk Tea', 'desc' => 'Authentic spiced Ceylon black tea with condensed milk.', 'usd' => 2.60, 'stock' => 40],
                    ['name' => 'Earl Grey Milk Tea', 'desc' => 'Bergamot-scented black tea steeped with silky fresh milk.', 'usd' => 2.70, 'stock' => 28],
                    ['name' => 'Iced Lemon Tea', 'desc' => 'Freshly brewed black tea shaken with zesty lemon juice.', 'usd' => 2.00, 'stock' => 55],
                    ['name' => 'Iced Lychee Tea', 'desc' => 'Fragrant jasmine tea served with whole sweet lychee fruits.', 'usd' => 2.40, 'stock' => 42],
                ],
            ],
            [
                'category' => 'Mocktails & Refreshers',
                'description' => 'Sparkling fruit sodas, cold-pressed juices, and refreshing coolers.',
                'items' => [
                    ['name' => 'Virgin Mojito Mint', 'desc' => 'Crushed garden mint, fresh lime wedges, and sparkling soda.', 'usd' => 2.80, 'stock' => 30],
                    ['name' => 'Strawberry Yakult Fizz', 'desc' => 'Sweet strawberry compote mixed with probiotic drink and soda.', 'usd' => 3.00, 'stock' => 24],
                    ['name' => 'Passion Fruit Squash', 'desc' => 'Tangy tropical passion fruit pulp with chilled sparkling water.', 'usd' => 2.70, 'stock' => 28],
                    ['name' => 'Peach Honey Sparkling', 'desc' => 'White peach nectar, wildflower honey, and fizzy club soda.', 'usd' => 2.90, 'stock' => 22],
                    ['name' => 'Blue Ocean Citrus', 'desc' => 'Zesty blue curaçao syrup, lemon juice, and basil seeds.', 'usd' => 3.00, 'stock' => 18],
                    ['name' => 'Fresh Watermelon Juice', 'desc' => '100% cold-pressed red watermelon with zero added sugar.', 'usd' => 2.50, 'stock' => 15],
                    ['name' => 'Avocado Espresso Float', 'desc' => 'Creamy blended avocado topped with espresso and vanilla ice cream.', 'usd' => 3.60, 'stock' => 0],
                ],
            ],
            [
                'category' => 'Main Course & Rice Bowls',
                'description' => 'Hearty rice bowls, local favorites, pasta, and gourmet burgers.',
                'items' => [
                    ['name' => 'Chicken Katsu Curry Rice', 'desc' => 'Crispy panko chicken breast with Japanese golden curry over steamed rice.', 'usd' => 4.50, 'stock' => 20],
                    ['name' => 'Beef Teriyaki Rice Bowl', 'desc' => 'Tender sliced beef glazed in sweet-savory teriyaki sauce with sesame.', 'usd' => 5.20, 'stock' => 18],
                    ['name' => 'Salted Egg Chicken Bowl', 'desc' => 'Popcorn chicken coated in rich creamy salted egg yolk sauce.', 'usd' => 4.40, 'stock' => 22],
                    ['name' => 'Sambal Matah Crispy Chicken', 'desc' => 'Fried chicken fillet topped with fresh Balinese lemongrass sambal.', 'usd' => 4.20, 'stock' => 25],
                    ['name' => 'Nasi Goreng Kampung Spesial', 'desc' => 'Wok-fried aromatic rice with shredded chicken, prawn, and sunny-side egg.', 'usd' => 3.80, 'stock' => 30],
                    ['name' => 'Mie Goreng Tek-Tek Jawa', 'desc' => 'Traditional wok-tossed egg noodles with vegetables, chicken, and crackers.', 'usd' => 3.60, 'stock' => 28],
                    ['name' => 'Spaghetti Aglio e Olio Tuna', 'desc' => 'Al dente spaghetti sautéed with garlic, olive oil, chili flakes, and tuna.', 'usd' => 4.30, 'stock' => 16],
                    ['name' => 'Creamy Chicken Carbonara', 'desc' => 'Fettuccine tossed in parmesan cream sauce with smoked chicken.', 'usd' => 4.60, 'stock' => 19],
                    ['name' => 'Fish and Chips Tartar', 'desc' => 'Beer-battered dory fillet served with seasoned fries and tartar sauce.', 'usd' => 5.00, 'stock' => 14],
                    ['name' => 'Classic Smash Beef Burger', 'desc' => 'Double smashed beef patty, cheddar cheese, pickles, and house burger sauce.', 'usd' => 4.80, 'stock' => 3],
                ],
            ],
            [
                'category' => 'Snacks & Appetizers',
                'description' => 'Crispy finger foods, shareable platters, and savory bites.',
                'items' => [
                    ['name' => 'French Fries Sea Salt', 'desc' => 'Golden shoestring fries seasoned with flaky sea salt.', 'usd' => 2.20, 'stock' => 50],
                    ['name' => 'Truffle Parmesan Fries', 'desc' => 'Crispy fries tossed in white truffle oil, grated parmesan, and parsley.', 'usd' => 3.00, 'stock' => 25],
                    ['name' => 'Crispy Chicken Popcorn', 'desc' => 'Bite-sized seasoned fried chicken served with spicy mayo dip.', 'usd' => 2.80, 'stock' => 35],
                    ['name' => 'Mozzarella Cheese Sticks', 'desc' => 'Breaded stretchy mozzarella sticks paired with marinara sauce.', 'usd' => 3.20, 'stock' => 20],
                    ['name' => 'Beef Nachos Supreme', 'desc' => 'Corn tortilla chips loaded with minced beef, cheese sauce, and jalapeños.', 'usd' => 3.80, 'stock' => 18],
                    ['name' => 'Crispy Calamari Rings', 'desc' => 'Lightly battered squid rings served with garlic aioli and lemon.', 'usd' => 3.50, 'stock' => 15],
                    ['name' => 'Tahu Cabe Garam', 'desc' => 'Crispy diced tofu wok-tossed with bird’s eye chili, garlic, and scallions.', 'usd' => 2.00, 'stock' => 40],
                    ['name' => 'Pisang Goreng Gula Aren', 'desc' => 'Caramelized crispy banana fritters drizzled with palm sugar glaze.', 'usd' => 2.30, 'stock' => 0],
                ],
            ],
            [
                'category' => 'Pastries & Desserts',
                'description' => 'Freshly baked flaky viennoiserie, cakes, and sweet treats.',
                'items' => [
                    ['name' => 'French Butter Croissant', 'desc' => 'Flaky 27-layer pastry baked fresh every morning with cultured butter.', 'usd' => 2.40, 'stock' => 24],
                    ['name' => 'Pain au Chocolat', 'desc' => 'Crisp laminated pastry filled with two batons of dark chocolate.', 'usd' => 2.70, 'stock' => 20],
                    ['name' => 'Almond Frangipane Croissant', 'desc' => 'Twice-baked croissant filled with almond cream and toasted sliced almonds.', 'usd' => 3.10, 'stock' => 15],
                    ['name' => 'Burnt Basque Cheesecake', 'desc' => 'Caramelized crustless cream cheese cake with a soft, creamy center.', 'usd' => 3.80, 'stock' => 12],
                    ['name' => 'Classic Tiramisu Cup', 'desc' => 'Espresso-soaked ladyfingers layered with mascarpone cream and cocoa.', 'usd' => 3.90, 'stock' => 14],
                    ['name' => 'Warm Fudgy Brownie', 'desc' => 'Dense dark chocolate walnut brownie with a crackly top crust.', 'usd' => 2.90, 'stock' => 10, 'is_active' => false],
                ],
            ],
        ];

        $skuCounter = 1;

        foreach ($catalog as $group) {
            $categoryAttributes = ['name' => $group['category']];
            $categoryExtra = [];

            if ($hasCategorySlug) {
                $categoryExtra['slug'] = Str::slug($group['category']);
            }
            if ($hasCategoryDesc) {
                $categoryExtra['description'] = $group['description'];
            }

            $category = Category::firstOrCreate($categoryAttributes, $categoryExtra);

            foreach ($group['items'] as $item) {
                // Jika base_currency adalah IDR, konversi skala ke kelipatan ribuan
                $price = $isIdrBase
                    ? round($item['usd'] * 16000, -2)
                    : $item['usd'];

                $productData = [
                    'category_id' => $category->id,
                    'description' => $item['desc'],
                    'price' => $price,
                    'stock' => $item['stock'],
                    'is_active' => $item['is_active'] ?? true,
                    'image' => null,
                ];

                if ($hasProductSlug) {
                    $productData['slug'] = Str::slug($item['name']);
                }
                if ($hasProductSku) {
                    $productData['sku'] = 'FNB-' . str_pad((string) $skuCounter, 4, '0', STR_PAD_LEFT);
                }

                Product::updateOrCreate(
                    ['name' => $item['name']],
                    $productData
                );

                $skuCounter++;
            }
        }
    }
}