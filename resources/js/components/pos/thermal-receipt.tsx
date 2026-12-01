import { memo, useMemo } from "react";
import { useCurrency } from "@/hooks/use-currency";
import type {
    ReceiptTemplateId,
    StoreConfig,
} from "@/components/store-settings/types";

export interface ReceiptLineItem {
    id: number | string;
    name: string;
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
}

interface Props {
    orderNumber: string;
    createdAt: string | Date;
    items: ReceiptLineItem[];
    subtotal: number | string;
    taxAmount?: number | string;
    taxRate?: number;
    taxIncluded?: boolean;
    total: number | string;
    cashTendered?: number | string;
    changeAmount?: number | string;
    paymentMethod?: string;
    cashierName?: string;
    store?: Partial<StoreConfig>;
    template?: ReceiptTemplateId;
}

function ReceiptBarcode({
    value,
    color = "#1f1d1b",
}: {
    value: string;
    color?: string;
}) {
    const bars = useMemo(() => {
        const pattern: { x: number; w: number }[] = [];
        let cursor = 0;
        const seedStr = `POS-${value}-RECEIPT`;

        for (let i = 0; i < 54; i++) {
            const charCode = seedStr.charCodeAt(i % seedStr.length);
            const isThick = (charCode + i * 7) % 3 === 0;
            const gap = ((charCode + i * 3) % 2) + 1.5;
            const width = isThick ? 2.6 : 1.15;

            pattern.push({ x: cursor, w: width });
            cursor += width + gap;
        }

        return { pattern, totalWidth: cursor };
    }, [value]);

    return (
        <div className="flex flex-col items-center">
            <svg
                viewBox={`0 0 ${bars.totalWidth} 44`}
                className="h-11 w-full max-w-[250px]"
                preserveAspectRatio="none"
                aria-label={`Barcode ${value}`}
            >
                {bars.pattern.map((bar, idx) => (
                    <rect
                        key={idx}
                        x={bar.x}
                        y={0}
                        width={bar.w}
                        height={44}
                        fill={color}
                    />
                ))}
            </svg>
        </div>
    );
}

export const ThermalReceipt = memo(function ThermalReceipt({
    orderNumber,
    createdAt,
    items,
    subtotal,
    taxAmount = 0,
    taxRate = 0,
    taxIncluded = false,
    total,
    cashTendered,
    changeAmount,
    paymentMethod,
    cashierName,
    store,
    template,
}: Props) {
    const { format } = useCurrency();

    const activeTemplate: ReceiptTemplateId =
        template || store?.receipt_template || "vintage";

    const storeName = store?.name?.trim() || "Laravel POS";
    const subBrand = store?.tagline?.trim() || "POINT OF SALE";
    const motto =
        store?.receipt_footer?.trim() || "Thank you for your purchase!";
    const storeSlug = storeName.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

    const formattedDate = useMemo(() => {
        const d = new Date(createdAt);
        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, "0");
        const minutes = String(d.getMinutes()).padStart(2, "0");
        return `${day}/${month} ${year} ${hours}.${minutes}`;
    }, [createdAt]);

    const numericOrderNo = useMemo(() => {
        const digits = orderNumber.replace(/\D/g, "");
        return (digits || "1").padStart(6, "0");
    }, [orderNumber]);

    const hasCashDetails =
        cashTendered !== undefined && Number(cashTendered) > 0;

    // =========================================================================
    // TEMPLATE 2: MODERN MINIMALIST POS
    // =========================================================================
    if (activeTemplate === "modern") {
        return (
            <div className="relative w-full overflow-hidden rounded-[10px] border border-zinc-200 bg-white px-6 py-7 font-sans text-zinc-900 shadow-md dark:border-zinc-300 dark:bg-white dark:text-zinc-900">
                {/* Top Accent Strip */}
                <div className="mb-5 flex items-center justify-between border-b border-zinc-100 pb-4">
                    <div>
                        <span className="inline-block rounded bg-orange-600 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                            Official Receipt
                        </span>
                        <h2 className="mt-2 text-xl font-bold tracking-tight text-zinc-950">
                            {storeName}
                        </h2>
                        <p className="text-[11px] font-medium text-zinc-500">
                            {subBrand}
                        </p>
                    </div>

                    <div className="text-right font-mono">
                        <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                            Order No
                        </p>
                        <p className="text-sm font-bold text-orange-600">
                            #{numericOrderNo}
                        </p>
                    </div>
                </div>

                {/* Meta Info */}
                <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-zinc-50 p-3 text-[11px]">
                    <div>
                        <span className="block text-[10px] text-zinc-400 uppercase">
                            Date & Time
                        </span>
                        <span className="font-mono font-semibold text-zinc-800">
                            {formattedDate}
                        </span>
                    </div>
                    <div className="text-right">
                        <span className="block text-[10px] text-zinc-400 uppercase">
                            Cashier
                        </span>
                        <span className="font-semibold text-zinc-800">
                            {cashierName || "Staff"}
                        </span>
                    </div>
                </div>

                {/* Items */}
                <div className="divide-y divide-zinc-100 text-xs">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-start justify-between gap-3 py-2.5"
                        >
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-zinc-900">
                                    {item.name}
                                </p>
                                <p className="font-mono text-[11px] text-zinc-500">
                                    {item.quantity} × {format(item.unitPrice)}
                                </p>
                            </div>
                            <span className="shrink-0 font-mono font-bold text-zinc-900 tabular-nums">
                                {format(item.subtotal)}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Totals Card */}
                <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50/80 p-3.5 text-xs">
                    {Number(taxRate) > 0 && (
                        <div className="mb-2 space-y-1 border-b border-zinc-200 pb-2 text-[11px] text-zinc-600">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-mono tabular-nums">
                                    {format(subtotal)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>
                                    Tax ({taxRate}%{taxIncluded ? " incl." : ""}
                                    )
                                </span>
                                <span className="font-mono tabular-nums">
                                    {format(taxAmount)}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="flex items-baseline justify-between">
                        <span className="text-xs font-bold tracking-wide text-zinc-700 uppercase">
                            Total Paid
                        </span>
                        <span className="font-mono text-lg font-extrabold text-orange-600 tabular-nums">
                            {format(total)}
                        </span>
                    </div>

                    {hasCashDetails && (
                        <div className="mt-2.5 space-y-1 border-t border-zinc-200 pt-2 font-mono text-[11px] text-zinc-600">
                            {paymentMethod && (
                                <div className="flex justify-between">
                                    <span>Payment</span>
                                    <span className="font-bold text-zinc-800 uppercase">
                                        {paymentMethod}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span>Cash Tendered</span>
                                <span>{format(cashTendered!)}</span>
                            </div>
                            <div className="flex justify-between font-bold text-zinc-900">
                                <span>Change</span>
                                <span>{format(changeAmount ?? 0)}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Barcode & Footer */}
                <div className="mt-5">
                    <ReceiptBarcode value={orderNumber} color="#18181b" />
                </div>

                <div className="mt-4 text-center">
                    <p className="text-xs font-semibold text-zinc-800">
                        {motto}
                    </p>
                    {store?.show_receipt_address !== false &&
                        store?.address && (
                            <p className="mt-0.5 text-[10px] text-zinc-500">
                                {store.address}
                            </p>
                        )}
                    {store?.phone && (
                        <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                            Tel: {store.phone}
                        </p>
                    )}
                </div>
            </div>
        );
    }

    // =========================================================================
    // TEMPLATE 3: CLASSIC 80MM DOT-MATRIX
    // =========================================================================
    if (activeTemplate === "classic") {
        return (
            <div className="font-receipt-mono relative w-full overflow-hidden rounded-[4px] border border-zinc-300 bg-neutral-50 px-5 py-6 text-black shadow-md dark:border-zinc-400 dark:bg-neutral-50 dark:text-black">
                <div className="text-center">
                    <h2 className="text-lg font-bold tracking-widest uppercase">
                        {storeName}
                    </h2>
                    <p className="text-[11px] uppercase">{subBrand}</p>
                    {store?.show_receipt_address !== false &&
                        store?.address && (
                            <p className="mt-0.5 text-[10px]">
                                {store.address}
                            </p>
                        )}
                    {store?.phone && (
                        <p className="text-[10px]">TEL: {store.phone}</p>
                    )}
                </div>

                <div className="my-3 border-y border-dashed border-black py-1.5 text-[11px]">
                    <div className="flex justify-between">
                        <span>NO: {orderNumber}</span>
                        <span>{formattedDate}</span>
                    </div>
                    {cashierName && (
                        <div className="flex justify-between">
                            <span>CASHIER:</span>
                            <span className="uppercase">{cashierName}</span>
                        </div>
                    )}
                </div>

                {/* Tabular Column Header */}
                <div className="mb-1.5 flex justify-between border-b border-black pb-1 text-[10px] font-bold uppercase">
                    <span>QTY / ITEM</span>
                    <span>AMOUNT</span>
                </div>

                <div className="space-y-2 text-xs">
                    {items.map((item) => (
                        <div key={item.id}>
                            <div className="flex justify-between gap-2 font-bold">
                                <span>
                                    {item.quantity}x {item.name}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                    {format(item.subtotal)}
                                </span>
                            </div>
                            <p className="pl-4 text-[10px] text-zinc-700">
                                @ {format(item.unitPrice)}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-4 border-t-2 border-double border-black pt-2.5 text-xs">
                    {Number(taxRate) > 0 && (
                        <div className="mb-1.5 space-y-0.5 text-[11px]">
                            <div className="flex justify-between">
                                <span>SUBTOTAL</span>
                                <span>{format(subtotal)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>
                                    TAX ({taxRate}%{taxIncluded ? " INCL" : ""})
                                </span>
                                <span>{format(taxAmount)}</span>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between text-sm font-bold">
                        <span>GRAND TOTAL</span>
                        <span className="tabular-nums">{format(total)}</span>
                    </div>

                    {hasCashDetails && (
                        <div className="mt-2 space-y-0.5 border-t border-dashed border-black pt-1.5 text-[11px]">
                            {paymentMethod && (
                                <div className="flex justify-between">
                                    <span>PAY TYPE</span>
                                    <span className="uppercase">
                                        {paymentMethod}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span>CASH</span>
                                <span>{format(cashTendered!)}</span>
                            </div>
                            <div className="flex justify-between font-bold">
                                <span>CHANGE</span>
                                <span>{format(changeAmount ?? 0)}</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-5">
                    <ReceiptBarcode value={orderNumber} color="#000000" />
                </div>

                <div className="mt-3 text-center text-[11px]">
                    <p className="font-bold uppercase">*** {motto} ***</p>
                    <p className="mt-1 text-[10px]">
                        ITEMS SOLD ARE NON-REFUNDABLE
                    </p>
                </div>
            </div>
        );
    }

    // =========================================================================
    // TEMPLATE 4: WARM ESPRESSO BOUTIQUE
    // =========================================================================
    if (activeTemplate === "editorial") {
        return (
            <div className="relative w-full overflow-hidden rounded-[8px] border border-amber-900/25 bg-[#faf6f0] p-4 text-[#2c1e16] shadow-md dark:border-amber-900/30 dark:bg-[#faf6f0] dark:text-[#2c1e16]">
                <div className="border border-amber-900/30 px-5 py-6">
                    <div className="text-center">
                        <p className="font-mono text-[10px] tracking-[0.28em] text-amber-800 uppercase">
                            {subBrand}
                        </p>
                        <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-wide text-[#2c1e16]">
                            {storeName}
                        </h2>
                        {store?.show_receipt_address !== false &&
                            store?.address && (
                                <p className="mt-1 text-[10px] text-amber-950/70">
                                    {store.address}
                                </p>
                            )}
                    </div>

                    <div className="my-4 flex items-center justify-between border-y border-amber-900/25 py-2 font-mono text-[11px] text-amber-950/80">
                        <span>{orderNumber}</span>
                        <span>{formattedDate}</span>
                    </div>

                    <div className="space-y-3 py-1 font-mono text-xs">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-baseline justify-between gap-2"
                            >
                                <div className="min-w-0 flex-1">
                                    <span className="font-semibold text-[#2c1e16]">
                                        {item.name}
                                    </span>
                                    <span className="ml-1.5 text-[11px] text-amber-800">
                                        ×{item.quantity}
                                    </span>
                                </div>
                                <span className="shrink-0 font-semibold tabular-nums">
                                    {format(item.subtotal)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 border-t border-amber-900/25 pt-3 font-mono text-xs">
                        {Number(taxRate) > 0 && (
                            <div className="mb-2 space-y-1 text-[11px] text-amber-950/75">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>{format(subtotal)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>
                                        Tax ({taxRate}%
                                        {taxIncluded ? " incl." : ""})
                                    </span>
                                    <span>{format(taxAmount)}</span>
                                </div>
                            </div>
                        )}

                        <div className="flex items-baseline justify-between border-t border-dashed border-amber-900/30 pt-2 text-sm font-bold text-amber-900">
                            <span>TOTAL</span>
                            <span className="text-base tabular-nums">
                                {format(total)}
                            </span>
                        </div>

                        {hasCashDetails && (
                            <div className="mt-2 space-y-0.5 text-[11px] text-amber-950/75">
                                {paymentMethod && (
                                    <div className="flex justify-between">
                                        <span>Method</span>
                                        <span className="font-semibold uppercase">
                                            {paymentMethod}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span>Tendered</span>
                                    <span>{format(cashTendered!)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-[#2c1e16]">
                                    <span>Change</span>
                                    <span>{format(changeAmount ?? 0)}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-5">
                        <ReceiptBarcode value={orderNumber} color="#2c1e16" />
                    </div>

                    <div className="mt-4 text-center">
                        <p className="font-serif text-sm italic text-amber-900">
                            {motto}
                        </p>
                        <p className="mt-1 font-mono text-[10px] tracking-widest text-amber-950/60 uppercase">
                            {store?.phone ? `TEL ${store.phone}` : storeSlug}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================================
    // TEMPLATE 1 (DEFAULT): VINTAGE HERITAGE THERMAL
    // =========================================================================
    return (
        <div className="receipt-paper font-receipt-mono relative w-full overflow-hidden rounded-[6px] border border-[#d6cec0] bg-[#f4efe6] px-6 py-7 text-[#1f1d1b] shadow-md dark:border-[#d6cec0] dark:bg-[#f4efe6] dark:text-[#1f1d1b]">
            <div className="flex items-center justify-between text-xs font-bold tracking-wider">
                <span className="text-[#d92b2b]">RECEIPT</span>
                <span className="text-[#1f1d1b]">No. {numericOrderNo}</span>
            </div>

            <div className="mt-5 text-center">
                <h2 className="font-receipt-script -rotate-2 text-4xl leading-none font-bold text-[#d92b2b] select-none sm:text-[42px]">
                    {storeName}
                </h2>

                <p className="mt-1.5 text-[11px] font-bold tracking-[0.22em] text-[#d92b2b] uppercase">
                    {subBrand}
                </p>

                <p className="mt-2.5 text-[11px] tracking-tight text-[#2b2927]">
                    /{motto}/
                </p>

                {store?.show_receipt_address !== false && store?.address && (
                    <p className="mt-1 text-[10px] text-[#57524b]">
                        {store.address}
                    </p>
                )}
            </div>

            <div className="my-5 border-y-2 border-dashed border-[#2b2927] py-2 text-center text-xs font-bold tracking-wider text-[#1f1d1b]">
                DATE: {formattedDate}
            </div>

            <div className="space-y-3.5 py-2 text-xs">
                {items.map((item) => {
                    const label =
                        item.quantity > 1
                            ? `${item.name} (x${item.quantity})`
                            : item.name;

                    return (
                        <div key={item.id} className="leading-snug">
                            <div className="flex items-end gap-1.5">
                                <span className="font-bold text-[#1f1d1b]">
                                    {label}
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="mb-1 min-w-[24px] flex-1 border-b-2 border-dotted border-[#3b3834]"
                                />
                                <span className="shrink-0 font-bold text-[#1f1d1b] tabular-nums">
                                    {format(item.subtotal)}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-5 border-t-2 border-dashed border-[#2b2927] pt-4">
                {Number(taxRate) > 0 && (
                    <div className="mb-2 space-y-1 text-[11px] text-[#4a4640]">
                        <div className="flex justify-between">
                            <span>SUBTOTAL</span>
                            <span className="tabular-nums">
                                {format(subtotal)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>
                                TAX ({taxRate}%{taxIncluded ? " INCL." : ""})
                            </span>
                            <span className="tabular-nums">
                                {format(taxAmount)}
                            </span>
                        </div>
                    </div>
                )}

                <div className="flex items-baseline justify-between text-base font-bold tracking-wide text-[#1f1d1b]">
                    <span>TOTAL:</span>
                    <span className="text-lg tabular-nums">
                        {format(total)}
                    </span>
                </div>

                {hasCashDetails && (
                    <div className="mt-2.5 space-y-1 border-t border-dotted border-[#7a7368] pt-2 text-[11px] text-[#3b3834]">
                        {paymentMethod && (
                            <div className="flex justify-between">
                                <span>METHOD</span>
                                <span className="font-bold uppercase">
                                    {paymentMethod}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span>CASH TENDERED</span>
                            <span className="tabular-nums">
                                {format(cashTendered!)}
                            </span>
                        </div>
                        <div className="flex justify-between font-bold text-[#1f1d1b]">
                            <span>CHANGE</span>
                            <span className="tabular-nums">
                                {format(changeAmount ?? 0)}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6">
                <ReceiptBarcode value={orderNumber} color="#1f1d1b" />
            </div>

            <div className="mt-4 text-center">
                <p className="font-receipt-script -rotate-2 text-3xl font-bold text-[#d92b2b] select-none sm:text-4xl">
                    Thank You!
                </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider text-[#2b2927]">
                <span>
                    {store?.phone
                        ? `tel. ${store.phone}`
                        : cashierName
                          ? `cashier: ${cashierName}`
                          : `no. ${orderNumber}`}
                </span>
                <span className="uppercase">{storeSlug}</span>
            </div>
        </div>
    );
});
