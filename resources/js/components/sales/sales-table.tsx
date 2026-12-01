import { memo } from "react";
import { Link, usePage } from "@inertiajs/react";
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Printer,
    ReceiptText,
    RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/use-currency";
import type { StoreConfig } from "@/components/store-settings/types";
import {
    extractPaymentMethod,
    formatOrderNumber,
    PaginatedSales,
    SaleRecord,
} from "./types";

interface Props {
    sales: PaginatedSales;
    hasActiveFilter: boolean;
    onResetFilters: () => void;
    onInspect: (sale: SaleRecord) => void;
}

function getSaleStatusMeta(status: string) {
    switch (status) {
        case "voided":
            return {
                label: "Voided",
                badgeClass:
                    "rounded-[4px] border-destructive/30 bg-destructive/12 font-medium text-destructive",
                dotClass: "bg-destructive",
                isInactive: true,
            };
        case "cancelled":
            return {
                label: "Cancelled",
                badgeClass:
                    "rounded-[4px] border-destructive/30 bg-destructive/12 font-medium text-destructive",
                dotClass: "bg-destructive",
                isInactive: true,
            };
        case "expired":
            return {
                label: "Expired",
                badgeClass:
                    "rounded-[4px] border-border bg-muted font-medium text-muted-foreground",
                dotClass: "bg-muted-foreground",
                isInactive: true,
            };
        case "pending":
            return {
                label: "Pending",
                badgeClass:
                    "rounded-[4px] border-amber-500/30 bg-amber-500/12 font-medium text-amber-600 dark:text-amber-400",
                dotClass: "bg-amber-500",
                isInactive: false,
            };
        default:
            return {
                label: "Completed",
                badgeClass:
                    "rounded-[4px] border-success/30 bg-success/12 font-medium text-success",
                dotClass: "bg-success",
                isInactive: false,
            };
    }
}

export const SalesTable = memo(function SalesTable({
    sales,
    hasActiveFilter,
    onResetFilters,
    onInspect,
}: Props) {
    const { format } = useCurrency();
    const { store } = usePage<{ store?: StoreConfig }>().props;

    const prevLink = sales.links[0]?.url;
    const nextLink = sales.links[sales.links.length - 1]?.url;

    return (
        <div className="overflow-hidden rounded-[12px] border border-border bg-card">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-sm">
                    <thead className="border-b border-border bg-muted/70 text-xs font-semibold text-muted-foreground">
                        <tr>
                            <th className="px-4 py-3 text-left">Order ID</th>
                            <th className="px-4 py-3 text-left">Date & Time</th>
                            <th className="px-4 py-3 text-left">Cashier</th>
                            <th className="px-4 py-3 text-left">Items</th>
                            <th className="px-4 py-3 text-center">Payment</th>
                            <th className="px-4 py-3 text-right">Total</th>
                            <th className="px-4 py-3 text-center">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                        {sales.data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-4 py-14 text-center"
                                >
                                    <div className="mx-auto flex max-w-xs flex-col items-center gap-2.5">
                                        <div className="flex size-12 items-center justify-center rounded-[8px] border border-border bg-secondary">
                                            <ReceiptText className="size-5 text-primary" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-semibold text-foreground">
                                                No sales records found
                                            </p>
                                            <p className="text-xs font-normal text-muted-foreground">
                                                {hasActiveFilter
                                                    ? "No transactions match your search or date filters."
                                                    : "Completed POS transactions will appear here."}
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
                                            <Link
                                                href="/transactions"
                                                className="mt-1 inline-flex min-h-9 items-center rounded-[8px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-strong"
                                            >
                                                Open POS Terminal
                                            </Link>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            sales.data.map((sale) => {
                                const orderNumber = formatOrderNumber(
                                    sale.id,
                                    store?.order_prefix,
                                );
                                const paymentMethod = extractPaymentMethod(
                                    sale.notes,
                                );
                                const statusMeta = getSaleStatusMeta(
                                    sale.status,
                                );
                                const itemCount = sale.items?.length ?? 0;
                                const unitCount =
                                    Number(sale.total_units) || itemCount;

                                const formattedDate = new Intl.DateTimeFormat(
                                    "en-GB",
                                    {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    },
                                ).format(new Date(sale.created_at));

                                return (
                                    <tr
                                        key={sale.id}
                                        onClick={() => onInspect(sale)}
                                        className="cursor-pointer transition-colors duration-150 hover:bg-muted/45"
                                    >
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-primary dark:text-primary-strong">
                                            {orderNumber}
                                        </td>

                                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                            {formattedDate}
                                        </td>

                                        <td className="px-4 py-3 text-xs font-medium text-foreground">
                                            {sale.user?.name ?? "System"}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="max-w-[220px]">
                                                <p className="truncate text-xs font-medium text-foreground">
                                                    {sale.items
                                                        ?.map(
                                                            (i) =>
                                                                `${i.product_name} (${i.quantity})`,
                                                        )
                                                        .join(", ") || "-"}
                                                </p>
                                                <p className="font-mono text-[11px] text-muted-foreground">
                                                    {itemCount} SKU •{" "}
                                                    {unitCount} qty
                                                </p>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center rounded-[4px] border border-border bg-secondary/70 px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                                                {paymentMethod}
                                            </span>
                                        </td>

                                        <td
                                            className={`px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums ${
                                                statusMeta.isInactive
                                                    ? "text-muted-foreground line-through"
                                                    : "text-foreground"
                                            }`}
                                        >
                                            {format(sale.total)}
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            <Badge
                                                variant="outline"
                                                className={
                                                    statusMeta.badgeClass
                                                }
                                            >
                                                <span
                                                    className={`mr-1.5 size-1.5 rounded-full ${statusMeta.dotClass}`}
                                                />
                                                {statusMeta.label}
                                            </Badge>
                                        </td>

                                        <td
                                            className="px-4 py-3 text-right"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    title="View Details"
                                                    aria-label={`View ${orderNumber}`}
                                                    onClick={() =>
                                                        onInspect(sale)
                                                    }
                                                    className="size-8 rounded-[4px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                                                >
                                                    <Eye className="size-4" />
                                                </Button>

                                                <Link
                                                    href={`/receipt/${sale.id}`}
                                                    title="Print Receipt"
                                                    aria-label={`Receipt ${orderNumber}`}
                                                    className="inline-flex size-8 items-center justify-center rounded-[4px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                                                >
                                                    <Printer className="size-4" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            {sales.total > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                    <span>
                        Showing{" "}
                        <strong className="font-semibold text-foreground">
                            {sales.from ?? 0}–{sales.to ?? 0}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-semibold text-foreground">
                            {sales.total}
                        </strong>{" "}
                        transactions
                    </span>

                    {sales.last_page > 1 && (
                        <div className="flex items-center gap-1.5">
                            {prevLink ? (
                                <Link
                                    href={prevLink}
                                    preserveScroll
                                    className="inline-flex h-8 items-center gap-1 rounded-[4px] border border-border bg-card px-2.5 font-medium text-foreground hover:bg-secondary"
                                >
                                    <ChevronLeft className="size-3.5" />
                                    Prev
                                </Link>
                            ) : (
                                <span className="inline-flex h-8 cursor-not-allowed items-center gap-1 rounded-[4px] border border-border bg-card/50 px-2.5 opacity-45">
                                    <ChevronLeft className="size-3.5" />
                                    Prev
                                </span>
                            )}

                            <span className="px-2 font-mono text-xs font-semibold text-foreground">
                                {sales.current_page} / {sales.last_page}
                            </span>

                            {nextLink ? (
                                <Link
                                    href={nextLink}
                                    preserveScroll
                                    className="inline-flex h-8 items-center gap-1 rounded-[4px] border border-border bg-card px-2.5 font-medium text-foreground hover:bg-secondary"
                                >
                                    Next
                                    <ChevronRight className="size-3.5" />
                                </Link>
                            ) : (
                                <span className="inline-flex h-8 cursor-not-allowed items-center gap-1 rounded-[4px] border border-border bg-card/50 px-2.5 opacity-45">
                                    Next
                                    <ChevronRight className="size-3.5" />
                                </span>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});
