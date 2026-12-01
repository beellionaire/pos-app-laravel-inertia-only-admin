<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

#[Fillable(['key', 'value', 'receipt_template'])]
class StoreSetting extends Model
{
    protected $casts = [
        'value' => 'array',
    ];

    public static function defaultStoreConfig(): array
    {
        return [
            'name' => 'Laravel POS',
            'tagline' => 'Point of Sale',
            'phone' => '',
            'email' => '',
            'address' => '',
            'logo' => null,
            'tax_rate' => 0,
            'tax_included' => false,
            'low_stock_threshold' => 5,
            'order_prefix' => 'ORD',
            'receipt_footer' => 'Thank you for your purchase!',
            'receipt_template' => 'vintage',
            'show_receipt_address' => true,
            'qris_static_string' => '',
            'qris_expiry_minutes' => 5,
        ];
    }

    public static function getStoreConfig(): array
    {
        return Cache::rememberForever('store_setting.store', function () {
            $record = static::where('key', 'store')->first();

            return array_merge(
                static::defaultStoreConfig(),
                $record?->value ?? []
            );
        });
    }

    public static function setStoreConfig(array $partial): array
    {
        $merged = array_merge(static::getStoreConfig(), $partial);

        static::updateOrCreate(
            ['key' => 'store'],
            ['value' => $merged]
        );

        Cache::forget('store_setting.store');

        return static::getStoreConfig();
    }

    public static function defaultCurrencyConfig(): array
    {
        return [
            'base_currency' => 'USD',
            'code' => 'IDR',
            'locale' => 'id-ID',
            'symbol' => 'Rp',
            'decimals' => 0,
            'exchange_rate' => 16200,
            'auto_detect' => true,
            'auto_rate' => true,
            'rate_updated_at' => now()->toIso8601String(),
        ];
    }

    public static function getCurrencyConfig(): array
    {
        return Cache::rememberForever('store_setting.currency', function () {
            $record = static::where('key', 'currency')->first();

            return array_merge(
                static::defaultCurrencyConfig(),
                $record?->value ?? []
            );
        });
    }

    public static function setCurrencyConfig(array $config): array
    {
        $merged = array_merge(static::getCurrencyConfig(), $config);

        static::updateOrCreate(
            ['key' => 'currency'],
            ['value' => $merged]
        );

        Cache::forget('store_setting.currency');

        return static::getCurrencyConfig();
    }

    public static function fetchLiveExchangeRate(string $base, string $target): float
    {
        $base = strtoupper($base);
        $target = strtoupper($target);

        if ($base === $target) {
            return 1.0;
        }

        $cacheKey = "exchange_rate.{$base}.{$target}";

        return Cache::remember($cacheKey, now()->addHours(6), function () use ($base, $target) {
            try {
                $response = Http::timeout(5)->get("https://open.er-api.com/v6/latest/{$base}");

                if ($response->successful()) {
                    $rate = $response->json("rates.{$target}");
                    if (is_numeric($rate) && (float) $rate > 0) {
                        return (float) $rate;
                    }
                }
            } catch (\Throwable) {
                // Gunakan fallback rate di bawah jika server offline
            }

            $usdRates = [
                'USD' => 1.0,
                'IDR' => 16200.0,
                'SGD' => 1.34,
                'MYR' => 4.45,
                'EUR' => 0.92,
                'GBP' => 0.79,
                'JPY' => 153.0,
                'AUD' => 1.54,
            ];

            $baseInUsd = $usdRates[$base] ?? 1.0;
            $targetInUsd = $usdRates[$target] ?? 1.0;

            return round($targetInUsd / $baseInUsd, 6);
        });
    }
}