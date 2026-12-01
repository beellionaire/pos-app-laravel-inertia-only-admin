<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SaleController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');
        $period = (string) $request->input('period', 'all');
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');

        $query = Sale::query()
            ->with([
                'user:id,name',
                'items:id,sale_id,product_id,product_name,unit_price,quantity,subtotal',
            ])
            ->withSum('items as total_units', 'quantity')
            ->latest();

        // Filter Status (completed / voided)
        if (in_array($status, ['completed', 'voided'], true)) {
            $query->where('status', $status);
        }

        // Filter Periode Cepat atau Custom Date
        if ($period === 'today') {
            $query->whereDate('created_at', Carbon::today());
        } elseif ($period === 'week') {
            $query->where('created_at', '>=', Carbon::now()->startOfWeek());
        } elseif ($period === 'month') {
            $query->where('created_at', '>=', Carbon::now()->startOfMonth());
        } else {
            if ($dateFrom) {
                $query->whereDate('created_at', '>=', $dateFrom);
            }
            if ($dateTo) {
                $query->whereDate('created_at', '<=', $dateTo);
            }
        }

        // Pencarian berdasarkan ID Order, Kasir, Catatan/Metode Bayar, atau Nama Produk
        if ($search !== '') {
            $numericId = preg_replace('/[^0-9]/', '', $search);

            $query->where(function ($q) use ($search, $numericId) {
                if ($numericId !== '') {
                    $q->orWhere('id', (int) $numericId);
                }

                $q->orWhere('notes', 'ilike', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'ilike', "%{$search}%"))
                    ->orWhereHas('items', fn ($i) => $i->where('product_name', 'ilike', "%{$search}%"));
            });
        }

        // Statistik Global (hanya menghitung transaksi completed)
        $completedQuery = Sale::query()->where('status', 'completed');
        $totalTransactions = (clone $completedQuery)->count();
        $totalRevenue = (float) (clone $completedQuery)->sum('total');
        $todayRevenue = (float) (clone $completedQuery)
            ->whereDate('created_at', Carbon::today())
            ->sum('total');
        $averageOrder = $totalTransactions > 0 ? $totalRevenue / $totalTransactions : 0;

        return Inertia::render('sales/index', [
            'sales' => $query->paginate(12)->withQueryString(),
            'stats' => [
                'total_transactions' => $totalTransactions,
                'total_revenue' => round($totalRevenue, 2),
                'today_revenue' => round($todayRevenue, 2),
                'average_order' => round($averageOrder, 2),
            ],
            'filters' => [
                'search' => $search,
                'status' => $status,
                'period' => $period,
                'date_from' => $dateFrom ?? '',
                'date_to' => $dateTo ?? '',
            ],
        ]);
    }

    public function void(Sale $sale): RedirectResponse
    {
        if ($sale->status === 'voided') {
            return back();
        }

        DB::transaction(function () use ($sale) {
            $sale->load('items');

            foreach ($sale->items as $item) {
                Product::where('id', $item->product_id)
                    ->increment('stock', $item->quantity);
            }

            $sale->update([
                'status' => 'voided',
            ]);
        });

        return back();
    }
}