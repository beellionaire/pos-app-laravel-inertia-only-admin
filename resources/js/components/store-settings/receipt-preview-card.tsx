import { memo } from "react";
import { Link } from "@inertiajs/react";
import { Palette, Receipt } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { ThermalReceipt } from "@/components/pos/thermal-receipt";
import { RECEIPT_TEMPLATES, StoreConfig } from "./types";

interface Props {
    store: StoreConfig;
}

export const ReceiptPreviewCard = memo(function ReceiptPreviewCard({
    store,
}: Props) {
    const { baseCurrency } = useCurrency();

    const isBaseZeroDecimal = baseCurrency === "IDR" || baseCurrency === "JPY";
    const sampleItem1 = isBaseZeroDecimal ? 28000 : 2.5;
    const sampleItem2 = isBaseZeroDecimal ? 45000 : 4.5;
    const sampleItem3 = isBaseZeroDecimal ? 32000 : 3.0;
    const subtotal = sampleItem1 + sampleItem2 + sampleItem3;

    const taxRate = Number(store.tax_rate) || 0;
    const taxAmount = store.tax_included
        ? subtotal - subtotal / (1 + taxRate / 100)
        : subtotal * (taxRate / 100);
    const grandTotal = store.tax_included ? subtotal : subtotal + taxAmount;

    const prefix = (store.order_prefix || "ORD").toUpperCase();
    const activeMeta =
        RECEIPT_TEMPLATES.find(
            (t) => t.id === (store.receipt_template || "vintage"),
        ) ?? RECEIPT_TEMPLATES[0];

    return (
        <aside className="sticky top-6 rounded-[12px] border border-border bg-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                    <Receipt className="size-4 text-primary" />
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            Live Receipt Preview
                        </h3>
                        <p className="text-[11px] text-muted-foreground">
                            Style: {activeMeta.name}
                        </p>
                    </div>
                </div>

                <Link
                    href="/store-settings/receipt-templates"
                    className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                >
                    <Palette className="size-3.5" />
                    Custom Receipt
                </Link>
            </div>

            <ThermalReceipt
                orderNumber={`${prefix}-001256`}
                createdAt={new Date()}
                items={[
                    {
                        id: 1,
                        name: "Caramel Macchiato",
                        quantity: 1,
                        unitPrice: sampleItem1,
                        subtotal: sampleItem1,
                    },
                    {
                        id: 2,
                        name: "Beef Teriyaki Rice Bowl",
                        quantity: 1,
                        unitPrice: sampleItem2,
                        subtotal: sampleItem2,
                    },
                    {
                        id: 3,
                        name: "French Butter Croissant",
                        quantity: 1,
                        unitPrice: sampleItem3,
                        subtotal: sampleItem3,
                    },
                ]}
                subtotal={subtotal}
                taxAmount={taxAmount}
                taxRate={taxRate}
                taxIncluded={store.tax_included}
                total={grandTotal}
                store={store}
            />
        </aside>
    );
});
