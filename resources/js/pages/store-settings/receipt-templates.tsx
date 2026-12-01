import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    Loader2,
    Palette,
    Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ThermalReceipt } from "@/components/pos/thermal-receipt";
import { useCurrency } from "@/hooks/use-currency";
import {
    RECEIPT_TEMPLATES,
    ReceiptTemplateId,
    StoreConfig,
} from "@/components/store-settings/types";
import type { BreadcrumbItem } from "@/types";

interface Props {
    store: StoreConfig;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Store Settings", href: "/store-settings" },
    { title: "Custom Receipt", href: "/store-settings/receipt-templates" },
];

export default function ReceiptTemplatesPage({ store }: Props) {
    const { baseCurrency } = useCurrency();
    const savedTemplate: ReceiptTemplateId =
        store.receipt_template || "vintage";

    const [selectedTemplate, setSelectedTemplate] =
        useState<ReceiptTemplateId>(savedTemplate);
    const [saving, setSaving] = useState(false);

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

    const activeTemplateMeta =
        RECEIPT_TEMPLATES.find((t) => t.id === selectedTemplate) ??
        RECEIPT_TEMPLATES[0];

    const hasUnsavedChange = selectedTemplate !== savedTemplate;

    function handleApplyTemplate(
        templateToSave: ReceiptTemplateId = selectedTemplate,
    ) {
        if (saving) return;

        router.post(
            "/store-settings/receipt-templates",
            { receipt_template: templateToSave },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    const chosen = RECEIPT_TEMPLATES.find(
                        (t) => t.id === templateToSave,
                    );
                    toast.success(
                        `Receipt style updated to "${chosen?.name ?? templateToSave}"`,
                    );
                },
                onError: () => {
                    toast.error("Failed to save receipt template");
                },
            },
        );
    }

    return (
        <>
            <Head title="Custom Receipt Template" />

            <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Link
                                href="/store-settings"
                                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                            >
                                <ArrowLeft className="size-3.5" />
                                Store Settings
                            </Link>
                        </div>
                        <h1 className="pt-1 text-2xl font-semibold text-foreground">
                            Custom Receipt Style
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Choose a thermal receipt layout. Your selected
                            template will automatically be used for all POS
                            checkouts and reprinted receipts.
                        </p>
                    </div>

                    <Button
                        type="button"
                        disabled={saving || !hasUnsavedChange}
                        onClick={() => handleApplyTemplate(selectedTemplate)}
                        className="min-h-9 rounded-[8px] bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-strong disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                        ) : (
                            <Check className="mr-2 size-4" />
                        )}
                        {hasUnsavedChange
                            ? `Apply "${activeTemplateMeta.name}"`
                            : "Template Active"}
                    </Button>
                </div>

                {/* Main Split Layout: Template Cards (Left) & Full Live Preview (Right) */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left: Template Selector Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                        {RECEIPT_TEMPLATES.map((tpl) => {
                            const isSelected = selectedTemplate === tpl.id;
                            const isCurrentlyActive = savedTemplate === tpl.id;

                            return (
                                <div
                                    key={tpl.id}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setSelectedTemplate(tpl.id)}
                                    onKeyDown={(e) => {
                                        if (
                                            e.key === "Enter" ||
                                            e.key === " "
                                        ) {
                                            e.preventDefault();
                                            setSelectedTemplate(tpl.id);
                                        }
                                    }}
                                    className={`group relative flex cursor-pointer flex-col justify-between rounded-[12px] border p-4 text-left transition-all duration-150 ${
                                        isSelected
                                            ? "border-primary bg-primary-soft/20 ring-2 ring-primary/30"
                                            : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
                                    }`}
                                >
                                    <div>
                                        {/* Top Badges */}
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                                                <span
                                                    className="size-2.5 rounded-full border border-black/20"
                                                    style={{
                                                        backgroundColor:
                                                            tpl.paperTone,
                                                    }}
                                                />
                                                {tpl.badge}
                                            </span>

                                            {isCurrentlyActive ? (
                                                <span className="inline-flex items-center gap-1 rounded-[4px] bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                                                    <CheckCircle2 className="size-3" />
                                                    In Use
                                                </span>
                                            ) : isSelected ? (
                                                <span className="inline-flex items-center gap-1 rounded-[4px] bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                                                    Previewing
                                                </span>
                                            ) : null}
                                        </div>

                                        {/* Mini Visual Swatch */}
                                        <div
                                            className="mb-3.5 flex h-28 flex-col justify-between overflow-hidden rounded-[8px] border border-black/10 p-3 shadow-xs"
                                            style={{
                                                backgroundColor: tpl.paperTone,
                                            }}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span
                                                    className="h-2 w-12 rounded-xs"
                                                    style={{
                                                        backgroundColor:
                                                            tpl.accentColor,
                                                    }}
                                                />
                                                <span className="h-1.5 w-8 rounded-xs bg-zinc-400/60" />
                                            </div>

                                            <div className="space-y-1.5">
                                                <div className="h-1.5 w-full rounded-xs bg-zinc-800/20" />
                                                <div className="h-1.5 w-4/5 rounded-xs bg-zinc-800/20" />
                                                <div className="h-1.5 w-3/5 rounded-xs bg-zinc-800/20" />
                                            </div>

                                            <div className="flex items-center justify-between border-t border-dashed border-zinc-400/60 pt-1.5">
                                                <span className="h-2 w-10 rounded-xs bg-zinc-800/40" />
                                                <span
                                                    className="h-2.5 w-14 rounded-xs"
                                                    style={{
                                                        backgroundColor:
                                                            tpl.accentColor,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* Title & Description */}
                                        <h3 className="text-sm font-semibold text-foreground">
                                            {tpl.name}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            {tpl.description}
                                        </p>
                                    </div>

                                    {/* Quick Apply Action */}
                                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                                        <span className="text-[11px] font-medium text-muted-foreground">
                                            80mm Thermal Ready
                                        </span>

                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={
                                                isCurrentlyActive
                                                    ? "secondary"
                                                    : "default"
                                            }
                                            disabled={
                                                saving || isCurrentlyActive
                                            }
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedTemplate(tpl.id);
                                                handleApplyTemplate(tpl.id);
                                            }}
                                            className="h-8 rounded-[6px] px-3 text-xs font-semibold"
                                        >
                                            {isCurrentlyActive
                                                ? "Selected"
                                                : "Use Style"}
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Right: Live Full-Scale Preview */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-6 rounded-[12px] border border-border bg-card p-5">
                            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                                <div className="flex items-center gap-2">
                                    <Palette className="size-4 text-primary" />
                                    <div>
                                        <h2 className="text-sm font-semibold text-foreground">
                                            {activeTemplateMeta.name}
                                        </h2>
                                        <p className="text-[11px] text-muted-foreground">
                                            Live preview with your store profile
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1 rounded-[4px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
                                    <Sparkles className="size-3 text-primary" />
                                    Preview
                                </span>
                            </div>

                            <div className="mx-auto max-w-sm">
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
                                    cashTendered={grandTotal}
                                    changeAmount={0}
                                    paymentMethod="Cash"
                                    cashierName="Admin"
                                    store={store}
                                    template={selectedTemplate}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

ReceiptTemplatesPage.layout = {
    breadcrumbs,
};
