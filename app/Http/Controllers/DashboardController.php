<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\StoreSetting;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $storeConfig = StoreSetting::getStoreConfig();
        $lowStockThreshold = (int) ($storeConfig['low_stock_threshold'] ?? 5);
        $orderPrefix = strtoupper((string) ($storeConfig['order_prefix'] ?? 'ORD'));

        $today = Carbon::today();
        $yesterday = Carbon::yesterday();

        // 1. Statistik Pendapatan & Transaksi Hari Ini vs Kemarin
        $todayRevenue = (float) Sale::where('status', 'completed')
            ->whereDate('created_at', $today)
            ->sum('total');

        $yesterdayRevenue = (float) Sale::where('status', 'completed')
            ->whereDate('created_at', $yesterday)
            ->sum('total');

        $revenueGrowth = $this->calculateGrowth($todayRevenue, $yesterdayRevenue);

        $todayOrders = Sale::where('status', 'completed')
            ->whereDate('created_at', $today)
            ->count();

        $yesterdayOrders = Sale::where('status', 'completed')
            ->whereDate('created_at', $yesterday)
            ->count();

        $ordersGrowth = $this->calculateGrowth($todayOrders, $yesterdayOrders);

        // 2. Pendapatan Bulan Ini & Status Stok Produk
        $monthRevenue = (float) Sale::where('status', 'completed')
            ->where('created_at', '>=', Carbon::now()->startOfMonth())
            ->sum('total');

        $totalProducts = Product::where('is_active', true)->count();

        $lowStockCount = Product::where('is_active', true)
            ->where('stock', '<=', $lowStockThreshold)
            ->count();

        $outOfStockCount = Product::where('is_active', true)
            ->where('stock', 0)
            ->count();

        // 3. Grafik Pendapatan 7 Hari Terakhir
        $startDate = Carbon::today()->subDays(6);
        $dailySales = Sale::where('status', 'completed')
            ->where('created_at', '>=', $startDate->copy()->startOfDay())
            ->select(
                DB::raw('DATE(created_at) as sale_date'),
                DB::raw('SUM(total) as total_revenue'),
                DB::raw('COUNT(id) as total_orders')
            )
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get()
            ->keyBy('sale_date');

        $weeklyRevenue = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $key = $date->toDateString();
            $record = $dailySales->get($key);

            $weeklyRevenue[] = [
                'date' => $key,
                'day' => $date->format('D'),
                'label' => $date->format('d M'),
                'revenue' => round((float) ($record->total_revenue ?? 0), 2),
                'orders' => (int) ($record->total_orders ?? 0),
            ];
        }

        // 4. Top 5 Produk Terlaris (dari transaksi completed)
        $topProductsRaw = SaleItem::query()
            ->join('sales', 'sales.id', '=', 'sales_items.sale_id')
            ->leftJoin('products', 'products.id', '=', 'sales_items.product_id')
            ->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->where('sales.status', 'completed')
            ->select(
                'sales_items.product_id',
                'sales_items.product_name',
                'categories.name as category_name',
                'products.stock as current_stock',
                DB::raw('SUM(sales_items.quantity) as total_sold'),
                DB::raw('SUM(sales_items.subtotal) as total_revenue')
            )
            ->groupBy(
                'sales_items.product_id',
                'sales_items.product_name',
                'categories.name',
                'products.stock'
            )
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        $topProducts = $topProductsRaw->map(fn ($item) => [
            'id' => (int) $item->product_id,
            'name' => $item->product_name,
            'category' => $item->category_name ?? 'General',
            'sold' => (int) $item->total_sold,
            'revenue' => round((float) $item->total_revenue, 2),
            'stock' => (int) ($item->current_stock ?? 0),
        ])->values()->all();

        // 5. 6 Transaksi Terbaru
        $recentSales = Sale::with(['user:id,name', 'items:id,sale_id,product_name,quantity'])
            ->latest()
            ->limit(6)
            ->get();

        $recentTransactions = $recentSales->map(function (Sale $sale) use ($orderPrefix) {
            preg_match('/^Payment:\s*([A-Za-z0-9_-]+)/i', (string) $sale->notes, $matches);
            $paymentMethod = $matches[1] ?? 'Cash';

            $itemsSummary = $sale->items
                ->map(fn ($i) => "{$i->product_name} ({$i->quantity})")
                ->join(', ');

            return [
                'id' => $sale->id,
                'order_number' => $orderPrefix . '-' . str_pad((string) $sale->id, 5, '0', STR_PAD_LEFT),
                'cashier' => $sale->user?->name ?? 'System',
                'items_count' => (int) $sale->items->sum('quantity'),
                'items_summary' => $itemsSummary ?: '-',
                'payment_method' => $paymentMethod,
                'total' => round((float) $sale->total, 2),
                'status' => $sale->status,
                'created_at' => $sale->created_at->toIso8601String(),
                'time_ago' => $sale->created_at->diffForHumans(),
            ];
        })->values()->all();

        return Inertia::render('dashboard', [
            'stats' => [
                'today_revenue' => round($todayRevenue, 2),
                'yesterday_revenue' => round($yesterdayRevenue, 2),
                'revenue_growth' => $revenueGrowth,
                'today_orders' => $todayOrders,
                'yesterday_orders' => $yesterdayOrders,
                'orders_growth' => $ordersGrowth,
                'month_revenue' => round($monthRevenue, 2),
                'total_products' => $totalProducts,
                'low_stock_count' => $lowStockCount,
                'out_of_stock_count' => $outOfStockCount,
                'low_stock_threshold' => $lowStockThreshold,
            ],
            'weeklyRevenue' => $weeklyRevenue,
            'topProducts' => $topProducts,
            'recentTransactions' => $recentTransactions,
        ]);
    }

    private function calculateGrowth(float|int $current, float|int $previous): float
    {
        if ($previous <= 0) {
            return $current > 0 ? 100.0 : 0.0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
}