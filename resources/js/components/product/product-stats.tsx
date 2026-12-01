import { memo, useMemo } from "react";
import { AlertTriangle, CheckCircle2, Layers, Package } from "lucide-react";
import { Product } from "@/types";

interface Props {
    products: Product[];
}

export const ProductStats = memo(function ProductStats({ products }: Props) {
    const stats = useMemo(() => {
        const total = products.length;
        const active = products.filter((p) => p.is_active).length;
        const lowStock = products.filter(
            (p) => p.stock > 0 && p.stock <= 5,
        ).length;
        const outOfStock = products.filter((p) => p.stock === 0).length;
        return { total, active, lowStock, outOfStock };
    }, [products]);

    const cards = [
        {
            label: "Total Items",
            value: stats.total,
            hint: "Registered in catalog",
            icon: Package,
            iconColor: "text-primary-foreground",
            badgeBg: "bg-primary",
            featured: true,
        },
        {
            label: "Active in POS",
            value: stats.active,
            hint: "Visible at checkout",
            icon: CheckCircle2,
            iconColor: "text-success",
            badgeBg: "bg-success/12",
            featured: false,
        },
        {
            label: "Low Stock (≤ 5)",
            value: stats.lowStock,
            hint:
                stats.lowStock > 0 ? "Needs restock soon" : "Stock levels safe",
            icon: AlertTriangle,
            iconColor: "text-warning",
            badgeBg: "bg-warning/15",
            featured: false,
        },
        {
            label: "Out of Stock",
            value: stats.outOfStock,
            hint:
                stats.outOfStock > 0 ? "Unavailable in POS" : "Zero stockouts",
            icon: Layers,
            iconColor: "text-destructive",
            badgeBg: "bg-destructive/12",
            featured: false,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`flex items-start justify-between gap-3 rounded-[8px] border p-4 transition-colors duration-150 ${
                        card.featured
                            ? "border-primary/40 bg-primary-soft/50"
                            : "border-border bg-card hover:border-primary/35"
                    }`}
                >
                    <div className="min-w-0 space-y-1">
                        <p className="truncate text-xs font-medium text-muted-foreground">
                            {card.label}
                        </p>
                        <p className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                            {card.value}
                        </p>
                        <p className="truncate text-xs font-normal text-muted-foreground">
                            {card.hint}
                        </p>
                    </div>

                    <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-[8px] ${card.badgeBg}`}
                    >
                        <card.icon className={`size-5 ${card.iconColor}`} />
                    </div>
                </div>
            ))}
        </div>
    );
});
