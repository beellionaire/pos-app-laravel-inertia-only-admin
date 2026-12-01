<?php

namespace Database\Seeders;

use App\Models\StoreSetting;
use Illuminate\Database\Seeder;

class StoreSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        StoreSetting::firstOrCreate(
            ['key' => 'store'],
            ['value' => StoreSetting::defaultStoreConfig()]
        );

        StoreSetting::firstOrCreate(
            ['key' => 'currency'],
            [
                'value' => [
                    'code' => 'IDR',
                    'locale' => 'id-ID',
                    'symbol' => 'Rp',
                    'decimals' => 0,
                    'auto_detect' => true,
                ],
            ]
        );
    }
}