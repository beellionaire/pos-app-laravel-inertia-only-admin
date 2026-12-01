import { memo } from "react";
import { usePage } from "@inertiajs/react";
import { ImageOff, Package, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Product } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/use-currency";
import type { StoreConfig } from "@/components/store-settings/types";

interface Props {
    products: Product[];
    totalProducts: number;
    hasActiveFilter: boolean;
    onResetFilters: () => void;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
    onAddClick: () => void;
}

function resolveImageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("/") ||
        path.startsWith("blob:")
    ) {
        return path;
    }
    return `/storage/${path}`;
}

export const ProductTable = memo(function ProductTable({
    products,
    totalProducts,
    hasActiveFilter,
    onResetFilters,
    onEdit,
    onDelete,
    onAddClick,
}: Props) {
    const { format } = useCurrency();
    const { store } = usePage<{ store?: StoreConfig }>().props;
    const lowStockThreshold = store?.low_stock_threshold ?? 5;

    return (
        <div className="overflow-hidden rounded-[12px] border border-border bg-card">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-sm">
                    <thead className="border-b border-border bg-muted/70 text-xs font-semibold text-muted-foreground">
                        <tr>
                            <th className="w-[34%] px-4 py-3 text-left">
                                Name
                            </th>
                            <th className="w-[16%] px-4 py-3 text-left">
                                Category
                            </th>
                            <th className="w-[14%] px-4 py-3 text-right">
                                Price
                            </th>
                            <th className="w-[14%] px-4 py-3 text-right">
                                Stock
                            </th>
                            <th className="w-[12%] px-4 py-3 text-center">
                                Status
                            </th>
                            <th className="w-[10%] px-4 py-3 text-right">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                        {products.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-14 text-center"
                                >
                                    <div className="mx-auto flex max-w-xs flex-col items-center gap-2.5">
                                        <div className="flex size-12 items-center justify-center rounded-[8px] border border-border bg-secondary">
                                            <Package className="size-5 text-primary" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-semibold text-foreground">
                                                No products found
                                            </p>
                                            <p className="text-xs font-normal text-muted-foreground">
                                                {hasActiveFilter
                                                    ? "No items match your active search or filters."
                                                    : "Get started by adding your first POS item."}
                                            </p>
                                        </div>
                                        {hasActiveFilter ? (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={onResetFilters}
                                                className="mt-1 min-h-9 rounded-[8px]"
                                            >
                                                <RotateCcw className="mr-1.5 size-3.5" />
                                                Reset Filters
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={onAddClick}
                                                className="mt-1 min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground hover:bg-primary-strong"
                                            >
                                                + Add First Product
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            products.map((product) => {
                                const imageSrc = resolveImageUrl(product.image);
                                const isLowStock =
                                    product.stock > 0 &&
                                    product.stock <= lowStockThreshold;

                                return (
                                    <tr
                                        key={product.id}
                                        className="transition-colors duration-150 hover:bg-muted/45"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {imageSrc ? (
                                                    <img
                                                        src={imageSrc}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        className="size-10 shrink-0 rounded-[8px] border border-border object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-[8px] border border-border bg-muted text-muted-foreground">
                                                        <ImageOff className="size-4" />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-foreground">
                                                        {product.name}
                                                    </p>
                                                    {product.description && (
                                                        <p className="max-w-xs truncate text-xs font-normal text-muted-foreground">
                                                            {
                                                                product.description
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center rounded-[4px] border border-border bg-secondary/70 px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                                                {product.category?.name ??
                                                    "Uncategorized"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                                            {format(product.price)}
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <span
                                                className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums ${
                                                    product.stock === 0
                                                        ? "text-destructive"
                                                        : isLowStock
                                                          ? "text-warning"
                                                          : "text-foreground"
                                                }`}
                                            >
                                                {product.stock}
                                                {product.stock === 0 && (
                                                    <span className="rounded-[4px] bg-destructive/12 px-1.5 py-0.5 text-xs font-medium">
                                                        Out
                                                    </span>
                                                )}
                                                {isLowStock && (
                                                    <span className="rounded-[4px] bg-warning/15 px-1.5 py-0.5 text-xs font-medium">
                                                        Low
                                                    </span>
                                                )}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            <Badge
                                                variant={
                                                    product.is_active
                                                        ? "default"
                                                        : "secondary"
                                                }
                                                className={
                                                    product.is_active
                                                        ? "rounded-[4px] border-success/30 bg-success/12 font-medium text-success hover:bg-success/15"
                                                        : "rounded-[4px] font-medium"
                                                }
                                            >
                                                <span
                                                    className={`mr-1.5 size-1.5 rounded-full ${
                                                        product.is_active
                                                            ? "bg-success"
                                                            : "bg-muted-foreground"
                                                    }`}
                                                />
                                                {product.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </Badge>
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Edit ${product.name}`}
                                                    className="size-8 rounded-[4px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                                                    onClick={() =>
                                                        onEdit(product)
                                                    }
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Delete ${product.name}`}
                                                    className="size-8 rounded-[4px] text-muted-foreground hover:bg-destructive/12 hover:text-destructive"
                                                    onClick={() =>
                                                        onDelete(product)
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {totalProducts > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
                    <span>
                        Showing{" "}
                        <strong className="font-semibold text-foreground">
                            {products.length}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-semibold text-foreground">
                            {totalProducts}
                        </strong>{" "}
                        items
                    </span>

                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="font-medium text-primary hover:underline dark:text-primary-strong"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            )}
        </div>
    );
});
