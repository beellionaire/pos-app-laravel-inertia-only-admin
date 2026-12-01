export interface DashboardStatsData {
    today_revenue: number;
    yesterday_revenue: number;
    revenue_growth: number;
    today_orders: number;
    yesterday_orders: number;
    orders_growth: number;
    month_revenue: number;
    total_products: number;
    low_stock_count: number;
    out_of_stock_count: number;
    low_stock_threshold: number;
}

export interface DailyRevenuePoint {
    date: string;
    day: string;
    label: string;
    revenue: number;
    orders: number;
}

export interface TopProductItem {
    id: number;
    name: string;
    category: string;
    sold: number;
    revenue: number;
    stock: number;
}

export interface RecentTransactionItem {
    id: number;
    order_number: string;
    cashier: string;
    items_count: number;
    items_summary: string;
    payment_method: string;
    total: number;
    status: "completed" | "voided" | string;
    created_at: string;
    time_ago: string;
}

export interface DashboardProps {
    stats: DashboardStatsData;
    weeklyRevenue: DailyRevenuePoint[];
    topProducts: TopProductItem[];
    recentTransactions: RecentTransactionItem[];
}

export const DEFAULT_STATS: DashboardStatsData = {
    today_revenue: 0,
    yesterday_revenue: 0,
    revenue_growth: 0,
    today_orders: 0,
    yesterday_orders: 0,
    orders_growth: 0,
    month_revenue: 0,
    total_products: 0,
    low_stock_count: 0,
    out_of_stock_count: 0,
    low_stock_threshold: 5,
};

export const DEFAULT_WEEKLY_REVENUE: DailyRevenuePoint[] = [];
export const DEFAULT_TOP_PRODUCTS: TopProductItem[] = [];
export const DEFAULT_TRANSACTIONS: RecentTransactionItem[] = [];
