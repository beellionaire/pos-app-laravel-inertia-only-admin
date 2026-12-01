import { useId, useMemo, useState } from "react";
import { usePage } from "@inertiajs/react";
import {
    Banknote,
    CreditCard,
    Loader2,
    Minus,
    Plus,
    QrCode,
    Receipt,
    ShoppingBag,
    Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrency } from "@/hooks/use-currency";
import type { StoreConfig } from "@/components/store-settings/types";
import { PaymentMethod, PosCartItem } from "./types";

interface Props {
    items: PosCartItem[];
    subtotal: number;
    processing?: boolean;
    onRemove: (productId: number) => void;
    onSetQuantity: (productId: number, quantity: number) => void;
    onClear: () => void;
    onCheckout: (payload: {
        paymentMethod: PaymentMethod;
        cashTendered: number;
        total: number;
    }) => void;
}

const PAYMENT_OPTIONS: {
    id: PaymentMethod;
    label: string;
    icon: typeof Banknote;
}[] = [
    { id: "Cash", label: "Cash", icon: Banknote },
    { id: "QRIS", label: "QRIS", icon: QrCode },
    { id: "Card", label: "Card", icon: CreditCard },
];

export default function CartPanel({
    items,
    subtotal,
    processing = false,
    onRemove,
    onSetQuantity,
    onClear,
    onCheckout,
}: Props) {
    const uid = useId();
    const cashInputId = `${uid}-cash-received`;
    const paymentLabelId = `${uid}-payment-method`;

    const {
        format,
        formatDisplay,
        convert,
        rate,
        symbol,
        inputStep,
        isZeroDecimal,
    } = useCurrency();
    const { store } = usePage<{ store?: StoreConfig }>().props;

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
    const [cashInput, setCashInput] = useState<string>("");

    const totalItems = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity, 0),
        [items],
    );

    const taxRate = Number(store?.tax_rate) || 0;
    const taxIncluded = Boolean(store?.tax_included);
    const taxAmount =
        taxRate > 0
            ? taxIncluded
                ? subtotal - subtotal / (1 + taxRate / 100)
                : subtotal * (taxRate / 100)
            : 0;

    // Nilai dalam base_currency (untuk dikirim ke backend)
    const grandTotal = taxIncluded ? subtotal : subtotal + taxAmount;

    // Nilai dalam display currency (untuk perbandingan input tunai kasir)
    const grandTotalDisplay = convert(grandTotal);
    const cashAmount = parseFloat(cashInput) || 0;
    const changeDueDisplay = Math.max(cashAmount - grandTotalDisplay, 0);

    const isInsufficientCash =
        paymentMethod === "Cash" &&
        cashInput.trim() !== "" &&
        cashAmount + 0.01 < grandTotalDisplay;

    function handleSubmitCheckout() {
        if (items.length === 0 || processing || isInsufficientCash) return;

        // Konversi cash tendered dari display currency ke base_currency
        const cashTenderedBase =
            paymentMethod === "Cash" && cashInput.trim() !== ""
                ? Number((cashAmount / rate).toFixed(2))
                : Number(grandTotal.toFixed(2));

        onCheckout({
            paymentMethod,
            cashTendered: cashTenderedBase,
            total: grandTotal,
        });
        setCashInput("");
    }

    return (
        <aside className="flex h-full w-full flex-col border-border bg-card lg:w-[380px] lg:border-l xl:w-[400px]">
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
                <div className="flex items-center gap-2">
                    <Receipt className="size-4 text-primary" />
                    <h2 className="text-sm font-semibold text-foreground">
                        Current Order
                    </h2>
                    {totalItems > 0 && (
                        <span className="rounded-[4px] bg-secondary px-1.5 py-0.5 font-mono text-xs font-semibold text-secondary-foreground tabular-nums">
                            {totalItems}
                        </span>
                    )}
                </div>

                {items.length > 0 && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onClear}
                        disabled={processing}
                        className="h-7 rounded-[4px] px-2 text-xs font-medium text-muted-foreground hover:bg-destructive/12 hover:text-destructive"
                    >
                        Clear All
                    </Button>
                )}
            </div>

            <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto p-4">
                {items.length === 0 ? (
                    <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 text-center">
                        <div className="flex size-11 items-center justify-center rounded-[8px] border border-border bg-muted/60">
                            <ShoppingBag className="size-5 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                            Cart is empty
                        </p>
                        <p className="max-w-[220px] text-xs font-normal text-muted-foreground">
                            Select products from the catalog to start a new
                            transaction.
                        </p>
                    </div>
                ) : (
                    items.map((item) => {
                        const lineTotal =
                            (Number(item.product.price) || 0) * item.quantity;

                        return (
                            <div
                                key={item.product.id}
                                className="flex flex-col gap-2.5 rounded-[8px] border border-border bg-background p-3"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-foreground">
                                            {item.product.name}
                                        </p>
                                        <p className="font-mono text-xs text-muted-foreground tabular-nums">
                                            {format(item.product.price)} each
                                        </p>
                                    </div>

                                    <span className="shrink-0 font-mono text-sm font-semibold text-foreground tabular-nums">
                                        {format(lineTotal)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                                    <div className="inline-flex items-center rounded-[4px] border border-border bg-card">
                                        <button
                                            type="button"
                                            aria-label={`Decrease ${item.product.name} quantity`}
                                            onClick={() =>
                                                onSetQuantity(
                                                    item.product.id,
                                                    item.quantity - 1,
                                                )
                                            }
                                            className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                                        >
                                            <Minus className="size-3.5" />
                                        </button>

                                        <input
                                            id={`${uid}-qty-${item.product.id}`}
                                            name={`quantity_${item.product.id}`}
                                            type="number"
                                            aria-label={`${item.product.name} quantity`}
                                            min={1}
                                            max={item.product.stock}
                                            value={item.quantity}
                                            onChange={(e) =>
                                                onSetQuantity(
                                                    item.product.id,
                                                    parseInt(
                                                        e.target.value,
                                                        10,
                                                    ) || 0,
                                                )
                                            }
                                            className="h-7 w-11 border-x border-border bg-transparent text-center font-mono text-xs font-semibold text-foreground tabular-nums focus:outline-none"
                                        />

                                        <button
                                            type="button"
                                            aria-label={`Increase ${item.product.name} quantity`}
                                            disabled={
                                                item.quantity >=
                                                item.product.stock
                                            }
                                            onClick={() =>
                                                onSetQuantity(
                                                    item.product.id,
                                                    item.quantity + 1,
                                                )
                                            }
                                            className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Plus className="size-3.5" />
                                        </button>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Remove ${item.product.name}`}
                                        onClick={() =>
                                            onRemove(item.product.id)
                                        }
                                        className="size-7 rounded-[4px] text-muted-foreground hover:bg-destructive/12 hover:text-destructive"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="space-y-3.5 border-t border-border bg-muted/30 p-4">
                <div className="space-y-1.5">
                    <span
                        id={paymentLabelId}
                        className="block text-xs font-medium text-muted-foreground"
                    >
                        Payment Method
                    </span>
                    <div
                        role="group"
                        aria-labelledby={paymentLabelId}
                        className="grid grid-cols-3 gap-1.5"
                    >
                        {PAYMENT_OPTIONS.map((opt) => {
                            const active = paymentMethod === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setPaymentMethod(opt.id)}
                                    className={`flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] border text-xs font-semibold transition-colors duration-150 ${
                                        active
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                                    }`}
                                >
                                    <opt.icon className="size-3.5" />
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {paymentMethod === "Cash" && items.length > 0 && (
                    <div className="space-y-2 rounded-[8px] border border-border bg-card p-3">
                        <div className="flex items-center justify-between gap-2">
                            <Label
                                htmlFor={cashInputId}
                                className="text-xs font-medium text-muted-foreground"
                            >
                                Cash Tendered
                            </Label>
                            <div className="relative w-36">
                                <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                                    {symbol}
                                </span>
                                <Input
                                    id={cashInputId}
                                    name="cash_tendered"
                                    type="number"
                                    step={inputStep}
                                    min={0}
                                    placeholder={
                                        isZeroDecimal
                                            ? String(
                                                  Math.round(grandTotalDisplay),
                                              )
                                            : grandTotalDisplay.toFixed(2)
                                    }
                                    value={cashInput}
                                    onChange={(e) =>
                                        setCashInput(e.target.value)
                                    }
                                    className="h-8 rounded-[4px] bg-background pl-8 text-right font-mono text-xs font-semibold tabular-nums"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-border pt-2 text-xs">
                            <span className="text-muted-foreground">
                                Change Due
                            </span>
                            <span
                                className={`font-mono font-semibold tabular-nums ${
                                    isInsufficientCash
                                        ? "text-destructive"
                                        : "text-success"
                                }`}
                            >
                                {isInsufficientCash
                                    ? "Insufficient cash"
                                    : formatDisplay(changeDueDisplay)}
                            </span>
                        </div>
                    </div>
                )}

                <div className="space-y-1.5 border-t border-border pt-3">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Subtotal ({totalItems} items)</span>
                        <span className="font-mono tabular-nums">
                            {format(subtotal)}
                        </span>
                    </div>

                    {taxRate > 0 && (
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>
                                Tax ({taxRate}%{taxIncluded ? " incl." : ""})
                            </span>
                            <span className="font-mono tabular-nums">
                                {format(taxAmount)}
                            </span>
                        </div>
                    )}

                    <div className="flex items-baseline justify-between pt-1">
                        <span className="text-sm font-semibold text-foreground">
                            Total Payable
                        </span>
                        <span className="font-mono text-xl font-semibold text-foreground tabular-nums">
                            {format(grandTotal)}
                        </span>
                    </div>
                </div>

                <Button
                    type="button"
                    disabled={
                        items.length === 0 || processing || isInsufficientCash
                    }
                    onClick={handleSubmitCheckout}
                    className="min-h-11 w-full rounded-[8px] bg-primary text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-strong dark:hover:opacity-90"
                >
                    {processing && (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                    )}
                    {processing
                        ? "Processing Order..."
                        : `Complete Checkout • ${format(grandTotal)}`}
                </Button>
            </div>
        </aside>
    );
}
