import { memo, useMemo } from "react";
import { FolderCheck, FolderOpen, Layers, Package } from "lucide-react";
import { CategoryWithCount } from "./types";

interface Props {
    categories: CategoryWithCount[];
}

export const CategoryStats = memo(function CategoryStats({
    categories,
}: Props) {
    const stats = useMemo(() => {
        const total = categories.length;
        const inUse = categories.filter((c) => c.products_count > 0).length;
        const empty = categories.filter((c) => c.products_count === 0).length;
        const totalProducts = categories.reduce(
            (sum, c) => sum + (Number(c.products_count) || 0),
            0,
        );

        return { total, inUse, empty, totalProducts };
    }, [categories]);

    const cards = [
        {
            label: "Total Categories",
            value: stats.total,
            hint: "Product groups",
            icon: Layers,
            iconColor: "text-primary-foreground",
            badgeBg: "bg-primary",
            featured: true,
        },
        {
            label: "Active Categories",
            value: stats.inUse,
            hint: "Contains 1+ products",
            icon: FolderCheck,
            iconColor: "text-success",
            badgeBg: "bg-success/12",
            featured: false,
        },
        {
            label: "Empty Categories",
            value: stats.empty,
            hint:
                stats.empty > 0
                    ? "Safe to delete or fill"
                    : "All categories in use",
            icon: FolderOpen,
            iconColor: "text-warning",
            badgeBg: "bg-warning/15",
            featured: false,
        },
        {
            label: "Assigned Products",
            value: stats.totalProducts,
            hint: "Across all categories",
            icon: Package,
            iconColor: "text-primary",
            badgeBg: "bg-secondary",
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
