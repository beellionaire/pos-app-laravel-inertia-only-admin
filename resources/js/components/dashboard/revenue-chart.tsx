import { memo, useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { DailyRevenuePoint } from "./types";

interface Props {
    data: DailyRevenuePoint[];
}

export const RevenueChart = memo(function RevenueChart({ data }: Props) {
    const { format } = useCurrency();
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const { maxRevenue, totalWeekRevenue, totalWeekOrders } = useMemo(() => {
        const max = Math.max(...data.map((d) => d.revenue), 1);
        const sumRev = data.reduce((acc, d) => acc + d.revenue, 0);
        const sumOrd = data.reduce((acc, d) => acc + d.orders, 0);
        return {
            maxRevenue: max,
            totalWeekRevenue: sumRev,
            totalWeekOrders: sumOrd,
        };
    }, [data]);

    const activePoint =
        hoveredIndex !== null ? data[hoveredIndex] : data[data.length - 1];

    return (
        <div className="flex h-full flex-col justify-between rounded-[12px] border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="size-4 text-primary" />
                        <h2 className="text-sm font-semibold text-foreground">
                            7-Day Revenue Trend
                        </h2>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Weekly total:{" "}
                        <strong className="font-mono font-semibold text-foreground">
                            {format(totalWeekRevenue)}
                        </strong>{" "}
                        ({totalWeekOrders} orders)
                    </p>
                </div>

                {activePoint && (
                    <div className="rounded-[8px] border border-border bg-muted/50 px-3 py-1.5 text-right">
                        <p className="text-[11px] text-muted-foreground">
                            {activePoint.label} • {activePoint.orders} orders
                        </p>
                        <p className="font-mono text-xs font-semibold text-primary tabular-nums dark:text-primary-strong">
                            {format(activePoint.revenue)}
                        </p>
                    </div>
                )}
            </div>

            {/* Interactive Bar Chart */}
            <div className="mt-6 grid h-52 grid-cols-7 items-end gap-2 sm:gap-4">
                {data.map((point, idx) => {
                    const heightPct =
                        point.revenue > 0
                            ? Math.max((point.revenue / maxRevenue) * 100, 8)
                            : 4;
                    const isToday = idx === data.length - 1;
                    const isHovered = hoveredIndex === idx;

                    return (
                        <div
                            key={point.date}
                            onMouseEnter={() => setHoveredIndex(idx)}
                            onMouseLeave={() => setHoveredIndex(null)}
                            className="group flex h-full cursor-pointer flex-col items-center justify-end gap-2"
                        >
                            <div className="relative flex w-full flex-1 items-end justify-center">
                                <div
                                    style={{ height: `${heightPct}%` }}
                                    className={`w-full max-w-[42px] rounded-t-[6px] transition-all duration-200 ${
                                        point.revenue === 0
                                            ? "bg-muted"
                                            : isHovered || isToday
                                              ? "bg-primary"
                                              : "bg-primary/45 group-hover:bg-primary/80"
                                    }`}
                                />
                            </div>

                            <div className="text-center">
                                <p
                                    className={`text-xs font-semibold ${
                                        isToday
                                            ? "text-primary dark:text-primary-strong"
                                            : "text-foreground"
                                    }`}
                                >
                                    {point.day}
                                </p>
                                <p className="font-mono text-[10px] text-muted-foreground">
                                    {point.label}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
