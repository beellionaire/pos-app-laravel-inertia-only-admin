export interface SaleItemRecord {
    id: number;
    sale_id: number;
    product_id: number;
    product_name: string;
    unit_price: string | number;
    quantity: number;
    subtotal: string | number;
}

export interface SaleRecord {
    id: number;
    user_id: number;
    total: string | number;
    cash_tendered: string | number;
    change_amount: string | number;
    status: "completed" | "voided" | string;
    notes?: string | null;
    created_at: string;
    updated_at: string;
    total_units?: number | string | null;
    user?: {
        id: number;
        name: string;
    };
    items: SaleItemRecord[];
}

export interface SalesStatsData {
    total_transactions: number;
    total_revenue: number;
    today_revenue: number;
    average_order: number;
}

export interface SalesFilters {
    search: string;
    status: string;
    period: string;
    date_from: string;
    date_to: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedSales {
    data: SaleRecord[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export function extractPaymentMethod(notes?: string | null): string {
    if (!notes) return "Cash";
    const match = notes.match(/^Payment:\s*([A-Za-z0-9_-]+)/i);
    return match ? match[1] : "Cash";
}

export function formatOrderNumber(id: number, prefix?: string): string {
    const cleanPrefix = (prefix || "ORD").toUpperCase();
    return `${cleanPrefix}-${String(id).padStart(5, "0")}`;
}
