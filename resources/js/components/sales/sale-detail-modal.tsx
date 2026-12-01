import { useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
    Ban,
    Calendar,
    CreditCard,
    Loader2,
    Printer,
    Receipt,
    User,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useCurrency } from "@/hooks/use-currency";
import type { StoreConfig } from "@/components/store-settings/types";
import { extractPaymentMethod, formatOrderNumber, SaleRecord } from "./types";

interface Props {
    sale: SaleRecord | null;
    open: boolean;
    onClose: () => void;
}

export function SaleDetailModal({ sale, open, onClose }: Props) {
    const { format } = useCurrency();
    const { store } = usePage<{ store?: StoreConfig }>().props;
    const [voiding, setVoiding] = useState(false);

    if (!sale) return null;

    const orderNumber = formatOrderNumber(sale.id, store?.order_prefix);
    const paymentMethod = extractPaymentMethod(sale.notes);
    const isVoided = sale.status === "voided";

    const formattedDate = new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(sale.created_at));

    function handleVoidSale() {
        if (!sale || isVoided || voiding) return;

        router.patch(
            `/sales/${sale.id}/void`,
            {},
            {
                preserveScroll: true,
                onStart: () => setVoiding(true),
                onFinish: () => setVoiding(false),
                onSuccess: () => {
                    toast.success(
                        `Order ${orderNumber} voided and stock restored`,
                    );
                    onClose();
                },
                onError: () => {
                    toast.error("Failed to void transaction");
                },
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
            <DialogContent className="rounded-[12px] border-border bg-card sm:max-w-lg">
                <DialogHeader>
                    <div className="flex items-center justify-between gap-2 pr-6">
                        <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-[8px] bg-secondary text-primary">
                                <Receipt className="size-4" />
                            </div>
                            <div>
                                <DialogTitle className="font-mono text-base font-semibold text-foreground">
                                    {orderNumber}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground">
                                    Transaction details & purchased items
                                </DialogDescription>
                            </div>
                        </div>

                        <Badge
                            variant="outline"
                            className={
                                isVoided
                                    ? "rounded-[4px] border-destructive/30 bg-destructive/12 font-medium text-destructive"
                                    : "rounded-[4px] border-success/30 bg-success/12 font-medium text-success"
                            }
                        >
                            <span
                                className={`mr-1.5 size-1.5 rounded-full ${
                                    isVoided ? "bg-destructive" : "bg-success"
                                }`}
                            />
                            {isVoided ? "Voided" : "Completed"}
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Metadata Grid */}
                    <div className="grid grid-cols-3 gap-2 rounded-[8px] border border-border bg-muted/40 p-3 text-xs">
                        <div className="space-y-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                <Calendar className="size-3" />
                                Date
                            </span>
                            <p className="font-mono font-semibold text-foreground">
                                {formattedDate}
                            </p>
                        </div>

                        <div className="space-y-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                <User className="size-3" />
                                Cashier
                            </span>
                            <p className="truncate font-semibold text-foreground">
                                {sale.user?.name ?? "System"}
                            </p>
                        </div>

                        <div className="space-y-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                <CreditCard className="size-3" />
                                Method
                            </span>
                            <p className="font-semibold text-foreground">
                                {paymentMethod}
                            </p>
                        </div>
                    </div>

                    {/* Itemized List */}
                    <div className="max-h-60 divide-y divide-border overflow-y-auto rounded-[8px] border border-border bg-background">
                        {sale.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-foreground">
                                        {item.product_name}
                                    </p>
                                    <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                                        {item.quantity} ×{" "}
                                        {format(item.unit_price)}
                                    </p>
                                </div>

                                <span className="font-mono font-semibold text-foreground tabular-nums">
                                    {format(item.subtotal)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Totals Summary */}
                    <div className="space-y-1.5 rounded-[8px] border border-border bg-muted/30 p-3.5 text-xs">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Cash Tendered</span>
                            <span className="font-mono tabular-nums">
                                {format(sale.cash_tendered)}
                            </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                            <span>Change Returned</span>
                            <span className="font-mono tabular-nums">
                                {format(sale.change_amount)}
                            </span>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-border pt-2 text-sm font-semibold text-foreground">
                            <span>Total Paid</span>
                            <span className="font-mono text-base text-primary tabular-nums dark:text-primary-strong">
                                {format(sale.total)}
                            </span>
                        </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                        {!isVoided ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={voiding}
                                onClick={handleVoidSale}
                                className="h-9 rounded-[8px] text-xs font-semibold text-destructive hover:bg-destructive/12 hover:text-destructive"
                            >
                                {voiding ? (
                                    <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                                ) : (
                                    <Ban className="mr-1.5 size-3.5" />
                                )}
                                Void & Restore Stock
                            </Button>
                        ) : (
                            <span className="text-xs text-muted-foreground">
                                Stock has been returned to inventory.
                            </span>
                        )}

                        <Link
                            href={`/receipt/${sale.id}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                        >
                            <Printer className="size-3.5" />
                            Open Receipt
                        </Link>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
