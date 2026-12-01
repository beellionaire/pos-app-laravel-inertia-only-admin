<?php

namespace App\Http\Controllers;

use App\Models\StoreSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class StoreSettingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('store-settings/index', [
            'store' => StoreSetting::getStoreConfig(),
            'currency' => StoreSetting::getCurrencyConfig(),
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'tagline' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:100'],
            'address' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ]);

        $current = StoreSetting::getStoreConfig();
        $logoPath = $current['logo'] ?? null;

        if ($request->boolean('remove_logo') && $logoPath) {
            Storage::disk('public')->delete($logoPath);
            $logoPath = null;
        }

        if ($request->hasFile('logo')) {
            if ($logoPath) {
                Storage::disk('public')->delete($logoPath);
            }
            $logoPath = $request->file('logo')->store('store', 'public');
        }

        StoreSetting::setStoreConfig([
            'name' => $validated['name'],
            'tagline' => $validated['tagline'] ?? '',
            'phone' => $validated['phone'] ?? '',
            'email' => $validated['email'] ?? '',
            'address' => $validated['address'] ?? '',
            'logo' => $logoPath,
        ]);

        return back();
    }

    public function updateOperations(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'tax_included' => ['boolean'],
            'low_stock_threshold' => ['required', 'integer', 'min:0', 'max:10000'],
            'order_prefix' => ['required', 'string', 'max:10'],
            'receipt_footer' => ['nullable', 'string', 'max:255'],
            'show_receipt_address' => ['boolean'],
            'qris_static_string' => ['nullable', 'string', 'max:1000', 'starts_with:000201'],
            'qris_expiry_minutes' => ['nullable', 'integer', 'min:1', 'max:60'],
        ], [
            'qris_static_string.starts_with' => 'Format string QRIS tidak valid. Pastikan diawali dengan 000201.',
        ]);

        StoreSetting::setStoreConfig([
            ...$validated,
            'qris_static_string' => trim((string) ($validated['qris_static_string'] ?? '')),
            'qris_expiry_minutes' => (int) ($validated['qris_expiry_minutes'] ?? 5),
        ]);

        return back();
    }

    public function updateCurrency(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'base_currency' => ['nullable', 'string', 'size:3'],
            'code' => ['required', 'string', 'size:3'],
            'locale' => ['required', 'string', 'max:15'],
            'symbol' => ['required', 'string', 'max:8'],
            'decimals' => ['required', 'integer', 'min:0', 'max:2'],
            'exchange_rate' => ['nullable', 'numeric', 'gt:0'],
            'auto_detect' => ['required', 'boolean'],
            'auto_rate' => ['nullable', 'boolean'],
        ]);

        $current = StoreSetting::getCurrencyConfig();
        $baseCurrency = strtoupper($validated['base_currency'] ?? $current['base_currency'] ?? 'USD');
        $targetCode = strtoupper($validated['code']);
        $autoRate = array_key_exists('auto_rate', $validated)
            ? (bool) $validated['auto_rate']
            : (bool) ($current['auto_rate'] ?? true);

        if ($baseCurrency === $targetCode) {
            $rate = 1.0;
        } elseif ($autoRate) {
            $rate = StoreSetting::fetchLiveExchangeRate($baseCurrency, $targetCode);
        } else {
            $rate = (float) ($validated['exchange_rate'] ?? $current['exchange_rate'] ?? 1);
        }

        StoreSetting::setCurrencyConfig([
            'base_currency' => $baseCurrency,
            'code' => $targetCode,
            'locale' => $validated['locale'],
            'symbol' => $validated['symbol'],
            'decimals' => (int) $validated['decimals'],
            'exchange_rate' => $rate,
            'auto_detect' => (bool) $validated['auto_detect'],
            'auto_rate' => $autoRate,
            'rate_updated_at' => now()->toIso8601String(),
        ]);

        return back();
    }

    public function receiptTemplates(): Response
    {
        return Inertia::render('store-settings/receipt-templates', [
            'store' => StoreSetting::getStoreConfig(),
        ]);
    }

    public function updateReceiptTemplate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'receipt_template' => [
                'required',
                'string',
                Rule::in(['vintage', 'modern', 'classic', 'editorial']),
            ],
        ]);

        StoreSetting::setStoreConfig([
            'receipt_template' => $validated['receipt_template'],
        ]);

        return back();
    }
}