import { memo } from "react";
import {
    CalendarCheck,
    CircleDollarSign,
    ReceiptText,
    TrendingUp,
} from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { SalesStatsData } from "./types";

interface Props {
    stats: SalesStatsData;
}

export const SalesStats = memo(function SalesStats({ stats }: Props) {
    const { format } = useCurrency();

    const cards = [
        {
            label: "Total Revenue",
            value: format(stats.total_revenue),
            sub: "Completed transactions",
            icon: CircleDollarSign,
            accent: true,
        },
        {
            label: "Today's Sales",
            value: format(stats.today_revenue),
            sub: "Revenue collected today",
            icon: CalendarCheck,
            accent: false,
        },
        {
            label: "Completed Orders",
            value: stats.total_transactions.toLocaleString(),
            sub: "Valid receipts issued",
            icon: ReceiptText,
            accent: false,
        },
        {
            label: "Average Order",
            value: format(stats.average_order),
            sub: "Per completed sale",
            icon: TrendingUp,
            accent: false,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`flex items-start justify-between rounded-[12px] border p-4 ${
                        card.accent
                            ? "border-primary/40 bg-primary-soft/25"
                            : "border-border bg-card"
                    }`}
                >
                    <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">
                            {card.label}
                        </p>
                        <p className="truncate font-mono text-xl font-semibold text-foreground tabular-nums">
                            {card.value}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                            {card.sub}
                        </p>
                    </div>

                    <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-[8px] border ${
                            card.accent
                                ? "border-primary/30 bg-primary text-primary-foreground"
                                : "border-border bg-secondary text-primary"
                        }`}
                    >
                        <card.icon className="size-4" />
                    </div>
                </div>
            ))}
        </div>
    );
});
