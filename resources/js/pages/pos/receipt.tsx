import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowLeft, CheckCircle2, Printer, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThermalReceipt } from "@/components/pos/thermal-receipt";
import type { StoreConfig } from "@/components/store-settings/types";

interface SaleItemRecord {
    id: number;
    product_name: string;
    unit_price: string | number;
    quantity: number;
    subtotal: string | number;
}

interface SaleRecord {
    id: number;
    total: string | number;
    cash_tendered: string | number;
    change_amount: string | number;
    status: string;
    notes?: string | null;
    created_at: string;
    user?: { name: string };
    items: SaleItemRecord[];
}

interface Props {
    sale: SaleRecord;
}

export default function ReceiptPage({ sale }: Props) {
    const { store } = usePage<{ store?: StoreConfig }>().props;

    const prefix = (store?.order_prefix || "ORD").toUpperCase();
    const orderNumber = `${prefix}-${String(sale.id).padStart(6, "0")}`;

    const paymentMethod =
        sale.notes?.match(/^Payment:\s*([A-Za-z0-9_-]+)/i)?.[1] ?? "Cash";

    return (
        <>
            <Head title={`Receipt ${orderNumber}`} />

            <div className="flex min-h-dvh flex-col items-center justify-center bg-background p-4 text-foreground">
                {/* Action Bar (disembunyikan saat print) */}
                <div className="mb-4 flex w-full max-w-sm items-center justify-between gap-2 print:hidden">
                    <Link
                        href="/transactions"
                        className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
                    >
                        <ArrowLeft className="size-4" />
                        New Transaction
                    </Link>

                    <Button
                        type="button"
                        onClick={() => window.print()}
                        className="h-9 rounded-[8px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-strong"
                    >
                        <Printer className="mr-1.5 size-4" />
                        Print Receipt
                    </Button>
                </div>

                {/* Status Badge (disembunyikan saat print) */}
                <div className="mb-3 flex w-full max-w-sm items-center justify-center gap-2 rounded-[8px] border border-success/30 bg-success/10 py-2 text-success print:hidden">
                    <CheckCircle2 className="size-4" />
                    <span className="text-xs font-semibold">
                        Payment Confirmed • {orderNumber}
                    </span>
                </div>

                {/* Vintage Thermal Receipt */}
                <div className="w-full max-w-sm">
                    <ThermalReceipt
                        orderNumber={orderNumber}
                        createdAt={sale.created_at}
                        items={sale.items.map((item) => ({
                            id: item.id,
                            name: item.product_name,
                            quantity: item.quantity,
                            unitPrice: item.unit_price,
                            subtotal: item.subtotal,
                        }))}
                        subtotal={sale.total}
                        total={sale.total}
                        cashTendered={sale.cash_tendered}
                        changeAmount={sale.change_amount}
                        paymentMethod={paymentMethod}
                        cashierName={sale.user?.name}
                        store={store}
                    />
                </div>

                {/* Bottom CTA (disembunyikan saat print) */}
                <div className="mt-4 w-full max-w-sm print:hidden">
                    <Link
                        href="/transactions"
                        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-primary text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                    >
                        <ShoppingCart className="size-4" />
                        Back to POS Terminal
                    </Link>
                </div>
            </div>
        </>
    );
}
