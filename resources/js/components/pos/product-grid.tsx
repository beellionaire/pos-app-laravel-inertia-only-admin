import { memo, useMemo } from "react";
import { usePage } from "@inertiajs/react";
import { Package, Plus } from "lucide-react";
import { Product } from "@/types";
import { useCurrency } from "@/hooks/use-currency";
import type { StoreConfig } from "@/components/store-settings/types";
import { PosCartItem, resolveProductImage } from "./types";

interface Props {
    products: Product[];
    cartItems: PosCartItem[];
    onAdd: (product: Product) => void;
}

export const ProductGrid = memo(function ProductGrid({
    products,
    cartItems,
    onAdd,
}: Props) {
    const { format } = useCurrency();
    const { store } = usePage<{ store?: StoreConfig }>().props;
    const lowStockThreshold = store?.low_stock_threshold ?? 5;

    const quantityMap = useMemo(() => {
        const map = new Map<number, number>();
        for (const item of cartItems) {
            map.set(item.product.id, item.quantity);
        }
        return map;
    }, [cartItems]);

    if (products.length === 0) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 p-8 text-center">
                <div className="flex size-12 items-center justify-center rounded-[8px] border border-border bg-card">
                    <Package className="size-5 text-primary" />
                </div>
                <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                        No products available
                    </p>
                    <p className="text-xs font-normal text-muted-foreground">
                        Try a different search term or category filter.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="no-scrollbar flex-1 overflow-y-auto p-4 md:p-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {products.map((product) => {
                    const imageSrc = resolveProductImage(product.image);
                    const inCartQty = quantityMap.get(product.id) ?? 0;
                    const isOutOfStock = product.stock <= 0;
                    const isMaxReached =
                        inCartQty >= product.stock && !isOutOfStock;
                    const isLowStock =
                        product.stock > 0 && product.stock <= lowStockThreshold;

                    return (
                        <button
                            key={product.id}
                            type="button"
                            disabled={isOutOfStock || isMaxReached}
                            onClick={() => onAdd(product)}
                            className={`group relative flex flex-col overflow-hidden rounded-[8px] border text-left transition-colors duration-150 ${
                                isOutOfStock
                                    ? "cursor-not-allowed border-border bg-card/50 opacity-55"
                                    : inCartQty > 0
                                      ? "border-primary bg-card"
                                      : "border-border bg-card hover:border-primary/60 hover:bg-secondary/40"
                            }`}
                        >
                            <div className="absolute top-2 right-2 left-2 z-10 flex items-center justify-between gap-1">
                                {isOutOfStock ? (
                                    <span className="rounded-[4px] bg-destructive px-1.5 py-0.5 text-[11px] font-semibold text-destructive-foreground">
                                        Out of stock
                                    </span>
                                ) : isLowStock ? (
                                    <span className="rounded-[4px] border border-warning/30 bg-background/90 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-warning">
                                        {product.stock} left
                                    </span>
                                ) : (
                                    <span />
                                )}

                                {inCartQty > 0 && (
                                    <span className="rounded-[4px] bg-primary px-2 py-0.5 font-mono text-xs font-semibold text-primary-foreground tabular-nums">
                                        {inCartQty}×
                                    </span>
                                )}
                            </div>

                            <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-muted/50">
                                {imageSrc ? (
                                    <img
                                        src={imageSrc}
                                        alt={product.name}
                                        loading="lazy"
                                        className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center font-mono text-2xl font-semibold text-muted-foreground">
                                        {product.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                                <div className="space-y-0.5">
                                    {product.category?.name && (
                                        <p className="truncate text-[11px] font-medium text-muted-foreground">
                                            {product.category.name}
                                        </p>
                                    )}
                                    <p className="line-clamp-1 text-sm font-semibold text-foreground">
                                        {product.name}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1">
                                    <span className="font-mono text-sm font-semibold text-primary tabular-nums dark:text-primary-strong">
                                        {format(product.price)}
                                    </span>

                                    <span className="flex size-6 items-center justify-center rounded-[4px] border border-border bg-secondary text-foreground transition-colors duration-150 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                                        <Plus className="size-3.5" />
                                    </span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
});
