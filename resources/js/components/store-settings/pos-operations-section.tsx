import { FormEvent } from "react";
import { useForm } from "@inertiajs/react";
import { Loader2, QrCode, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { StoreConfig } from "./types";

interface Props {
    store: StoreConfig;
    onPreviewChange: (patch: Partial<StoreConfig>) => void;
}

export function PosOperationsSection({ store, onPreviewChange }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        tax_rate: String(store.tax_rate ?? 0),
        tax_included: Boolean(store.tax_included ?? false),
        low_stock_threshold: String(store.low_stock_threshold ?? 5),
        order_prefix: store.order_prefix ?? "ORD",
        receipt_footer: store.receipt_footer ?? "Thank you for your purchase!",
        show_receipt_address: Boolean(store.show_receipt_address ?? true),
        qris_static_string: store.qris_static_string ?? "",
        qris_expiry_minutes: String(store.qris_expiry_minutes ?? 5),
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        post("/store-settings/operations", {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("POS & receipt rules saved");
            },
        });
    }

    return (
        <section className="rounded-[12px] border border-border bg-card">
            <div className="flex items-start gap-3 border-b border-border px-6 py-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-secondary text-primary">
                    <ReceiptText className="size-4.5" />
                </div>
                <div className="space-y-0.5">
                    <h2 className="text-base font-semibold text-foreground">
                        Tax, Inventory & Receipt Rules
                    </h2>
                    <p className="text-xs font-normal text-muted-foreground">
                        Configure checkout tax rates, stock warning thresholds,
                        and receipt formatting.
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="space-y-5 p-6">
                {/* Tax Rate, Low Stock Threshold, Order Prefix */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="tax-rate"
                            className="text-xs font-medium text-foreground"
                        >
                            Tax / VAT Rate (%)
                        </Label>
                        <div className="relative">
                            <Input
                                id="tax-rate"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={data.tax_rate}
                                onChange={(e) => {
                                    setData("tax_rate", e.target.value);
                                    onPreviewChange({
                                        tax_rate:
                                            parseFloat(e.target.value) || 0,
                                    });
                                }}
                                className="h-9 rounded-[8px] bg-background pr-8 font-mono tabular-nums"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                                %
                            </span>
                        </div>
                        <InputError message={errors.tax_rate} />
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="low-stock"
                            className="text-xs font-medium text-foreground"
                        >
                            Low Stock Alert (Units)
                        </Label>
                        <Input
                            id="low-stock"
                            type="number"
                            min="1"
                            max="999"
                            value={data.low_stock_threshold}
                            onChange={(e) => {
                                setData("low_stock_threshold", e.target.value);
                                onPreviewChange({
                                    low_stock_threshold:
                                        parseInt(e.target.value, 10) || 5,
                                });
                            }}
                            className="h-9 rounded-[8px] bg-background font-mono tabular-nums"
                        />
                        <InputError message={errors.low_stock_threshold} />
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="order-prefix"
                            className="text-xs font-medium text-foreground"
                        >
                            Order ID Prefix
                        </Label>
                        <Input
                            id="order-prefix"
                            maxLength={10}
                            placeholder="ORD"
                            value={data.order_prefix}
                            onChange={(e) => {
                                const upper = e.target.value.toUpperCase();
                                setData("order_prefix", upper);
                                onPreviewChange({
                                    order_prefix: upper || "ORD",
                                });
                            }}
                            className="h-9 rounded-[8px] bg-background font-mono uppercase"
                        />
                        <InputError message={errors.order_prefix} />
                    </div>
                </div>

                {/* Toggle Options */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div
                        onClick={() => {
                            const next = !data.tax_included;
                            setData("tax_included", next);
                            onPreviewChange({ tax_included: next });
                        }}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-border bg-muted/40 p-3.5 transition-colors duration-150 hover:bg-secondary/60"
                    >
                        <div className="space-y-0.5">
                            <Label
                                htmlFor="tax-included"
                                className="cursor-pointer text-xs font-semibold text-foreground"
                            >
                                Tax-Inclusive Pricing
                            </Label>
                            <p className="text-xs font-normal text-muted-foreground">
                                {data.tax_included
                                    ? "Product prices already include tax."
                                    : "Tax is added on top of subtotal."}
                            </p>
                        </div>
                        <Switch
                            id="tax-included"
                            checked={data.tax_included}
                            onCheckedChange={(checked) => {
                                setData("tax_included", checked);
                                onPreviewChange({ tax_included: checked });
                            }}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    <div
                        onClick={() => {
                            const next = !data.show_receipt_address;
                            setData("show_receipt_address", next);
                            onPreviewChange({ show_receipt_address: next });
                        }}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-border bg-muted/40 p-3.5 transition-colors duration-150 hover:bg-secondary/60"
                    >
                        <div className="space-y-0.5">
                            <Label
                                htmlFor="show-address"
                                className="cursor-pointer text-xs font-semibold text-foreground"
                            >
                                Print Contact on Receipt
                            </Label>
                            <p className="text-xs font-normal text-muted-foreground">
                                Show store address & phone on header.
                            </p>
                        </div>
                        <Switch
                            id="show-address"
                            checked={data.show_receipt_address}
                            onCheckedChange={(checked) => {
                                setData("show_receipt_address", checked);
                                onPreviewChange({
                                    show_receipt_address: checked,
                                });
                            }}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                </div>

                {/* Receipt Footer Message */}
                <div className="space-y-1.5">
                    <Label
                        htmlFor="receipt-footer"
                        className="text-xs font-medium text-foreground"
                    >
                        Receipt Footer Note
                    </Label>
                    <Textarea
                        id="receipt-footer"
                        rows={2}
                        placeholder="e.g. Thank you for visiting! Wi-Fi: StoreGuest"
                        value={data.receipt_footer}
                        onChange={(e) => {
                            setData("receipt_footer", e.target.value);
                            onPreviewChange({ receipt_footer: e.target.value });
                        }}
                        className="rounded-[8px] bg-background"
                    />
                    <InputError message={errors.receipt_footer} />
                </div>

                {/* QRIS Payment (DANA Bisnis) */}
                <div className="space-y-4 rounded-[10px] border border-border bg-muted/30 p-4">
                    <div className="flex items-start gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-[6px] bg-primary/12 text-primary">
                            <QrCode className="size-4" />
                        </div>
                        <div className="space-y-0.5">
                            <h3 className="text-xs font-semibold text-foreground">
                                QRIS Payment (DANA Bisnis)
                            </h3>
                            <p className="text-xs font-normal text-muted-foreground">
                                Paste raw static QRIS string from your DANA
                                Bisnis QR code. Checkout totals will be injected
                                automatically.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="qris-static-string"
                            className="text-xs font-medium text-foreground"
                        >
                            Static QRIS Payload String
                        </Label>
                        <Textarea
                            id="qris-static-string"
                            rows={3}
                            placeholder="00020101021126610014ID.CO.DANA.WWW..."
                            value={data.qris_static_string}
                            onChange={(e) =>
                                setData("qris_static_string", e.target.value)
                            }
                            className="rounded-[8px] bg-background font-mono text-xs"
                        />
                        <InputError message={errors.qris_static_string} />
                    </div>

                    <div className="max-w-xs space-y-1.5">
                        <Label
                            htmlFor="qris-expiry-minutes"
                            className="text-xs font-medium text-foreground"
                        >
                            Payment Expiry Limit (Minutes)
                        </Label>
                        <Input
                            id="qris-expiry-minutes"
                            type="number"
                            min="1"
                            max="60"
                            value={data.qris_expiry_minutes}
                            onChange={(e) =>
                                setData("qris_expiry_minutes", e.target.value)
                            }
                            className="h-9 rounded-[8px] bg-background font-mono tabular-nums"
                        />
                        <InputError message={errors.qris_expiry_minutes} />
                    </div>
                </div>

                <div className="flex justify-end border-t border-border pt-4">
                    <Button
                        type="submit"
                        disabled={processing}
                        className="min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground hover:bg-primary-strong dark:hover:opacity-90"
                    >
                        {processing && (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                        )}
                        {processing ? "Saving..." : "Save POS Rules"}
                    </Button>
                </div>
            </form>
        </section>
    );
}
