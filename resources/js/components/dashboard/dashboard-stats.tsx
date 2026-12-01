import { memo } from "react";
import { Link } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    CalendarRange,
    CircleDollarSign,
    ShoppingBag,
} from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { DashboardStatsData } from "./types";

interface Props {
    stats: DashboardStatsData;
}

function GrowthBadge({ value }: { value: number }) {
    const isPositive = value >= 0;
    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-[4px] px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                isPositive
                    ? "bg-success/12 text-success"
                    : "bg-destructive/12 text-destructive"
            }`}
        >
            {isPositive ? (
                <ArrowUpRight className="size-3" />
            ) : (
                <ArrowDownRight className="size-3" />
            )}
            {Math.abs(value)}%
        </span>
    );
}

export const DashboardStats = memo(function DashboardStats({ stats }: Props) {
    const { format } = useCurrency();

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Today's Revenue */}
            <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-primary/40 bg-primary-soft/25 p-4">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                        Today's Revenue
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-[8px] bg-primary text-primary-foreground">
                        <CircleDollarSign className="size-4" />
                    </div>
                </div>

                <div>
                    <p className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                        {format(stats.today_revenue)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <GrowthBadge value={stats.revenue_growth} />
                        <span>
                            vs yesterday ({format(stats.yesterday_revenue)})
                        </span>
                    </div>
                </div>
            </div>

            {/* Today's Orders */}
            <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                        Today's Orders
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                        <ShoppingBag className="size-4" />
                    </div>
                </div>

                <div>
                    <p className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                        {stats.today_orders.toLocaleString()}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <GrowthBadge value={stats.orders_growth} />
                        <span>vs yesterday ({stats.yesterday_orders})</span>
                    </div>
                </div>
            </div>

            {/* Monthly Revenue */}
            <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                        This Month Revenue
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                        <CalendarRange className="size-4" />
                    </div>
                </div>

                <div>
                    <p className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                        {format(stats.month_revenue)}
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                        Active catalog:{" "}
                        <strong className="font-semibold text-foreground">
                            {stats.total_products}
                        </strong>{" "}
                        items
                    </p>
                </div>
            </div>

            {/* Low Stock Alert */}
            <Link
                href="/products"
                className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/30"
            >
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                        Stock Alerts
                    </span>
                    <div
                        className={`flex size-8 items-center justify-center rounded-[8px] border ${
                            stats.low_stock_count > 0
                                ? "border-amber-500/30 bg-amber-500/12 text-amber-500"
                                : "border-border bg-secondary text-muted-foreground"
                        }`}
                    >
                        <AlertTriangle className="size-4" />
                    </div>
                </div>

                <div>
                    <p className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                        {stats.low_stock_count}{" "}
                        <span className="font-sans text-xs font-normal text-muted-foreground">
                            items low
                        </span>
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                        {stats.out_of_stock_count > 0 ? (
                            <span className="font-medium text-destructive">
                                {stats.out_of_stock_count} out of stock
                            </span>
                        ) : (
                            `Threshold ≤ ${stats.low_stock_threshold} units`
                        )}
                    </p>
                </div>
            </Link>
        </div>
    );
});
