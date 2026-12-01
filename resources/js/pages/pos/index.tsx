import { useCallback, useEffect, useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { ArrowLeft, Search, ShoppingBag, Store, X } from "lucide-react";
import { toast } from "sonner";

import { Category, Product } from "@/types";
import { Input } from "@/components/ui/input";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ProductGrid } from "@/components/pos/product-grid";
import CartPanel from "@/components/pos/cart-panel";
import {
    QrisPaymentModal,
    QrisPaymentSession,
} from "@/components/pos/qris-payment-modal";
import { PaymentMethod, useCart } from "@/components/pos/types";
import { useCurrency } from "@/hooks/use-currency";
import type { StoreConfig } from "@/components/store-settings/types";

interface Props {
    products: Product[];
    categories?: Category[];
}

interface PageProps {
    store?: StoreConfig;
    flash?: {
        qris_payment?: QrisPaymentSession | null;
    };
    [key: string]: unknown;
}

export default function PosIndex({ products = [], categories = [] }: Props) {
    const { format } = useCurrency();
    const { store, flash } = usePage<PageProps>().props;
    const storeName = store?.name?.trim() || "POS Terminal";

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [processing, setProcessing] = useState(false);
    const [mobileCartOpen, setMobileCartOpen] = useState(false);
    const [qrisSession, setQrisSession] = useState<QrisPaymentSession | null>(
        flash?.qris_payment ?? null,
    );

    const {
        items,
        subtotal,
        totalItems,
        addItem,
        removeItem,
        setQuantity,
        clear,
    } = useCart();

    useEffect(() => {
        if (flash?.qris_payment) {
            setQrisSession(flash.qris_payment);
            setMobileCartOpen(false);
        }
    }, [flash?.qris_payment]);

    const availableCategories = useMemo(() => {
        if (categories.length > 0) return categories;
        const map = new Map<number, Category>();
        for (const p of products) {
            if (p.category && !map.has(p.category.id)) {
                map.set(p.category.id, p.category);
            }
        }
        return Array.from(map.values()).sort((a, b) =>
            a.name.localeCompare(b.name),
        );
    }, [categories, products]);

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();
        return products.filter((p) => {
            const matchesSearch =
                !keyword ||
                p.name.toLowerCase().includes(keyword) ||
                (p.category?.name ?? "").toLowerCase().includes(keyword);

            const matchesCategory =
                selectedCategory === "all" ||
                String(p.category_id) === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [products, search, selectedCategory]);

    const handleCheckout = useCallback(
        ({
            paymentMethod,
            cashTendered,
            total,
        }: {
            paymentMethod: PaymentMethod;
            cashTendered: number;
            total: number;
        }) => {
            if (items.length === 0) return;

            router.post(
                "/checkout",
                {
                    payment_method: paymentMethod,
                    cash_tendered: cashTendered,
                    items: items.map((item) => ({
                        product_id: item.product.id,
                        quantity: item.quantity,
                    })),
                },
                {
                    preserveScroll: true,
                    onStart: () => setProcessing(true),
                    onFinish: () => setProcessing(false),
                    onSuccess: (page) => {
                        const incomingQris = (page.props as PageProps).flash
                            ?.qris_payment;

                        if (incomingQris) {
                            setQrisSession(incomingQris);
                            setMobileCartOpen(false);
                            return;
                        }

                        toast.success(
                            `Transaction completed (${format(total)})`,
                        );
                        clear();
                        setMobileCartOpen(false);
                    },
                    onError: (errors) => {
                        const firstError = Object.values(errors)[0];
                        toast.error(
                            typeof firstError === "string"
                                ? firstError
                                : "Checkout failed. Please check stock availability.",
                        );
                    },
                },
            );
        },
        [items, format, clear],
    );

    return (
        <>
            <Head title={`POS — ${storeName}`} />

            <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
                <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Link
                            href="/dashboard"
                            aria-label="Back to Dashboard"
                            className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground"
                        >
                            <ArrowLeft className="size-4" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </Link>

                        <div className="hidden items-center gap-2 border-l border-border pl-3 md:flex">
                            <div className="flex size-7 items-center justify-center rounded-[4px] bg-primary text-primary-foreground">
                                <Store className="size-4" />
                            </div>
                            <span className="max-w-[160px] truncate text-sm font-semibold text-foreground">
                                {storeName}
                            </span>
                        </div>

                        <div className="relative w-full max-w-md flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id="pos-product-search"
                                name="pos_product_search"
                                aria-label="Search product or category"
                                className="h-9 rounded-[8px] border-border bg-background pr-8 pl-9"
                                placeholder="Search product or category..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setSearch("")}
                                    className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[4px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <CurrencySwitcher />
                        <ThemeToggle />
                    </div>
                </header>

                <div className="flex min-h-0 flex-1 overflow-hidden">
                    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                        <div className="no-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border bg-background px-4 py-2.5 md:px-6">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory("all")}
                                className={`min-h-8 shrink-0 rounded-[4px] px-3 py-1 text-xs font-semibold transition-colors duration-150 ${
                                    selectedCategory === "all"
                                        ? "bg-primary text-primary-foreground"
                                        : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                                }`}
                            >
                                All Items ({products.length})
                            </button>

                            {availableCategories.map((cat) => {
                                const active =
                                    selectedCategory === String(cat.id);
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedCategory(String(cat.id))
                                        }
                                        className={`min-h-8 shrink-0 rounded-[4px] px-3 py-1 text-xs font-semibold transition-colors duration-150 ${
                                            active
                                                ? "bg-primary text-primary-foreground"
                                                : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                );
                            })}
                        </div>

                        <ProductGrid
                            products={filteredProducts}
                            cartItems={items}
                            onAdd={addItem}
                        />
                    </div>

                    <div className="hidden lg:flex">
                        <CartPanel
                            items={items}
                            subtotal={subtotal}
                            processing={processing}
                            onRemove={removeItem}
                            onSetQuantity={setQuantity}
                            onClear={clear}
                            onCheckout={handleCheckout}
                        />
                    </div>
                </div>

                <div className="border-t border-border bg-card p-3 lg:hidden">
                    <Sheet
                        open={mobileCartOpen}
                        onOpenChange={setMobileCartOpen}
                    >
                        <SheetTrigger asChild>
                            <button
                                type="button"
                                className="flex min-h-11 w-full items-center justify-between rounded-[8px] bg-primary px-4 text-sm font-semibold text-primary-foreground"
                            >
                                <span className="flex items-center gap-2">
                                    <ShoppingBag className="size-4" />
                                    View Order ({totalItems}{" "}
                                    {totalItems === 1 ? "item" : "items"})
                                </span>
                                <span className="font-mono tabular-nums">
                                    {format(subtotal)}
                                </span>
                            </button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="w-full p-0 sm:max-w-md"
                        >
                            <SheetTitle className="sr-only">
                                Current Order Cart
                            </SheetTitle>
                            <CartPanel
                                items={items}
                                subtotal={subtotal}
                                processing={processing}
                                onRemove={removeItem}
                                onSetQuantity={setQuantity}
                                onClear={clear}
                                onCheckout={handleCheckout}
                            />
                        </SheetContent>
                    </Sheet>
                </div>
            </div>

            <QrisPaymentModal
                session={qrisSession}
                onPaid={(receiptUrl) => {
                    setQrisSession(null);
                    clear();
                    router.visit(receiptUrl);
                }}
                onClose={() => setQrisSession(null)}
            />
        </>
    );
}
