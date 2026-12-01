<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use App\Models\StoreSetting;
use App\Services\DynamicQrisService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function store(Request $request, DynamicQrisService $qrisService): RedirectResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'cash_tendered' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $paymentLabel = $validated['payment_method'] ?? 'Cash';
        $isQris = strcasecmp($paymentLabel, 'QRIS') === 0;

        $storeConfig = StoreSetting::getStoreConfig();
        $currencyConfig = StoreSetting::getCurrencyConfig();

        if ($isQris && trim((string) ($storeConfig['qris_static_string'] ?? '')) === '') {
            throw ValidationException::withMessages([
                'payment_method' => 'Kode QRIS DANA Bisnis belum diatur di menu Store Settings.',
            ]);
        }

        // Alur QRIS Dinamis DANA Bisnis: buat transaksi berstatus "pending" tanpa memotong stok dulu
        if ($isQris) {
            $qrisSession = DB::transaction(function () use (
                $request,
                $validated,
                $storeConfig,
                $currencyConfig,
                $qrisService
            ) {
                [$subtotal, $saleItems] = $this->prepareLineItems($validated['items'], false);

                $taxRate = (float) ($storeConfig['tax_rate'] ?? 0);
                $taxIncluded = (bool) ($storeConfig['tax_included'] ?? false);
                $taxAmount = ($taxRate > 0 && ! $taxIncluded)
                    ? $subtotal * ($taxRate / 100)
                    : 0.0;

                $total = round($subtotal + $taxAmount, 2);

                $amountIdr = strtoupper((string) ($currencyConfig['base_currency'] ?? 'USD')) === 'IDR'
                    ? (int) round($total)
                    : (int) round($total * (float) ($currencyConfig['exchange_rate'] ?? 16200));

                $dynamicPayload = $qrisService->generate(
                    (string) $storeConfig['qris_static_string'],
                    $amountIdr
                );

                $expiryMinutes = max(1, (int) ($storeConfig['qris_expiry_minutes'] ?? 5));
                $expiresAt = now()->addMinutes($expiryMinutes);
                $notes = trim(($validated['notes'] ?? '') ?: 'Payment: QRIS');

                $sale = Sale::create([
                    'user_id' => $request->user()->id,
                    'total' => $total,
                    'cash_tendered' => $total,
                    'change_amount' => 0.0,
                    'status' => 'pending',
                    'notes' => $notes,
                    'qris_payload' => $dynamicPayload,
                    'qris_expires_at' => $expiresAt,
                ]);

                $sale->items()->createMany($saleItems);

                $prefix = strtoupper((string) ($storeConfig['order_prefix'] ?? 'ORD'));
                $orderNumber = $sale->order_number ?? sprintf('%s-%06d', $prefix, $sale->id);

                return [
                    'sale_id' => $sale->id,
                    'order_number' => $orderNumber,
                    'amount_idr' => $amountIdr,
                    'qr_string' => $dynamicPayload,
                    'expires_at' => $expiresAt->toIso8601String(),
                ];
            });

            return back()->with('qris_payment', $qrisSession);
        }

        // Alur Cash / Card: langsung "completed" dan potong stok
        $saleId = DB::transaction(function () use ($request, $validated, $storeConfig, $paymentLabel) {
            [$subtotal, $saleItems] = $this->prepareLineItems($validated['items'], true);

            $taxRate = (float) ($storeConfig['tax_rate'] ?? 0);
            $taxIncluded = (bool) ($storeConfig['tax_included'] ?? false);

            $taxAmount = ($taxRate > 0 && ! $taxIncluded)
                ? $subtotal * ($taxRate / 100)
                : 0.0;

            $total = round($subtotal + $taxAmount, 2);
            $cash = round((float) $validated['cash_tendered'], 2);

            // Toleransi 0.01 untuk pembulatan konversi kurs mata uang
            if ($cash + 0.01 < $total) {
                throw ValidationException::withMessages([
                    'cash_tendered' => 'Cash tendered is less than total payable.',
                ]);
            }

            $changeAmount = max(round($cash - $total, 2), 0.0);
            $notes = trim(($validated['notes'] ?? '') ?: "Payment: {$paymentLabel}");

            $sale = Sale::create([
                'user_id' => $request->user()->id,
                'total' => $total,
                'cash_tendered' => max($cash, $total),
                'change_amount' => $changeAmount,
                'status' => 'completed',
                'notes' => $notes,
            ]);

            $sale->items()->createMany($saleItems);

            return $sale->id;
        });

        return redirect()->route('receipt', $saleId);
    }

    public function confirmQris(Sale $sale): JsonResponse
    {
        if ($sale->status !== 'pending') {
            return response()->json([
                'message' => "Transaksi tidak dapat dikonfirmasi (status: {$sale->status}).",
            ], 422);
        }

        if ($sale->qris_expires_at && now()->greaterThan($sale->qris_expires_at)) {
            $sale->update(['status' => 'expired']);

            return response()->json([
                'message' => 'Batas waktu pembayaran QRIS sudah habis.',
            ], 422);
        }

        DB::transaction(function () use ($sale) {
            $lockedSale = Sale::where('id', $sale->id)->lockForUpdate()->firstOrFail();

            if ($lockedSale->status !== 'pending') {
                return;
            }

            foreach ($lockedSale->items as $item) {
                $product = Product::lockForUpdate()->findOrFail($item->product_id);

                if ($product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Stok \"{$product->name}\" tidak mencukupi (tersisa: {$product->stock}).",
                    ]);
                }

                $product->decrement('stock', $item->quantity);
            }

            $lockedSale->update(['status' => 'completed']);
        });

        return response()->json([
            'status' => 'completed',
            'receipt_url' => route('receipt', $sale),
        ]);
    }

    public function cancelQris(Sale $sale, Request $request): JsonResponse
    {
        if ($sale->status !== 'pending') {
            return response()->json([
                'message' => "Transaksi tidak dapat dibatalkan karena statusnya sudah {$sale->status}.",
                'status' => $sale->status,
            ], 422);
        }

        $newStatus = $request->boolean('expired') ? 'expired' : 'cancelled';
        $sale->update(['status' => $newStatus]);

        return response()->json([
            'status' => $sale->fresh()->status,
        ]);
    }

    public function receipt(Sale $sale): Response
    {
        $sale->load(['items', 'user']);

        return Inertia::render('pos/receipt', [
            'sale' => $sale,
        ]);
    }

    /**
     * Validasi keaktifan dan ketersediaan stok item sebelum checkout.
     *
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     * @return array{0: float, 1: array<int, array<string, mixed>>}
     */
    private function prepareLineItems(array $items, bool $decrementStock): array
    {
        $subtotal = 0.0;
        $saleItems = [];

        foreach ($items as $item) {
            $product = Product::lockForUpdate()->findOrFail($item['product_id']);

            if (! $product->is_active) {
                throw ValidationException::withMessages([
                    'items' => "Product \"{$product->name}\" is inactive.",
                ]);
            }

            if ($product->stock < $item['quantity']) {
                throw ValidationException::withMessages([
                    'items' => "Not enough stock for \"{$product->name}\" (available: {$product->stock}).",
                ]);
            }

            $lineSubtotal = (float) $product->price * $item['quantity'];
            $subtotal += $lineSubtotal;

            $saleItems[] = [
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price' => $product->price,
                'quantity' => $item['quantity'],
                'subtotal' => round($lineSubtotal, 2),
            ];

            if ($decrementStock) {
                $product->decrement('stock', $item['quantity']);
            }
        }

        return [$subtotal, $saleItems];
    }
}