import { memo } from "react";
import { Link } from "@inertiajs/react";
import { Flame, ShoppingCart } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { TopProductItem } from "./types";

interface Props {
    products: TopProductItem[];
}

export const TopProducts = memo(function TopProducts({ products }: Props) {
    const { format } = useCurrency();
    const maxSold = Math.max(...products.map((p) => p.sold), 1);

    return (
        <div className="flex h-full flex-col justify-between rounded-[12px] border border-border bg-card p-5">
            <div>
                <div className="flex items-center justify-between border-b border-border pb-3.5">
                    <div className="flex items-center gap-2">
                        <Flame className="size-4 text-primary" />
                        <h2 className="text-sm font-semibold text-foreground">
                            Top Selling Items
                        </h2>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                        By units sold
                    </span>
                </div>

                {products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                        <p className="text-xs font-semibold text-foreground">
                            No sales data yet
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                            Best-selling menu items will rank here
                            automatically.
                        </p>
                        <Link
                            href="/transactions"
                            className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-strong"
                        >
                            <ShoppingCart className="size-3.5" />
                            Start Selling
                        </Link>
                    </div>
                ) : (
                    <div className="mt-4 space-y-4">
                        {products.map((item, idx) => {
                            const barWidth = Math.max(
                                (item.sold / maxSold) * 100,
                                8,
                            );

                            return (
                                <div
                                    key={`${item.id}-${idx}`}
                                    className="space-y-1.5"
                                >
                                    <div className="flex items-start justify-between gap-2 text-xs">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-foreground">
                                                <span className="mr-1.5 font-mono text-muted-foreground">
                                                    #{idx + 1}
                                                </span>
                                                {item.name}
                                            </p>
                                            <p className="text-[11px] text-muted-foreground">
                                                {item.category} •{" "}
                                                <span className="font-mono">
                                                    {item.sold} sold
                                                </span>
                                            </p>
                                        </div>

                                        <span className="shrink-0 font-mono font-semibold text-foreground tabular-nums">
                                            {format(item.revenue)}
                                        </span>
                                    </div>

                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            style={{ width: `${barWidth}%` }}
                                            className="h-full rounded-full bg-primary transition-all duration-300"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
});
