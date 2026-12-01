import { useCallback, useEffect, useRef, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { Search, ShoppingCart, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SalesStats } from "@/components/sales/sales-stats";
import { SalesTable } from "@/components/sales/sales-table";
import { SaleDetailModal } from "@/components/sales/sale-detail-modal";
import {
    PaginatedSales,
    SaleRecord,
    SalesFilters,
    SalesStatsData,
} from "@/components/sales/types";
import type { BreadcrumbItem } from "@/types";

interface Props {
    sales: PaginatedSales;
    stats: SalesStatsData;
    filters: SalesFilters;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Sales History", href: "/sales" },
];

const STATUS_TABS = [
    { id: "all", label: "All Status" },
    { id: "completed", label: "Completed" },
    { id: "pending", label: "Pending" },
    { id: "cancelled", label: "Cancelled" },
    { id: "voided", label: "Voided" },
];

const PERIOD_TABS = [
    { id: "all", label: "All Time" },
    { id: "today", label: "Today" },
    { id: "week", label: "This Week" },
    { id: "month", label: "This Month" },
];

export default function SalesHistoryIndex({ sales, stats, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? "");
    const [selectedSale, setSelectedSale] = useState<SaleRecord | null>(null);
    const isFirstRender = useRef(true);

    const applyFilters = useCallback(
        (patch: Partial<SalesFilters>) => {
            const next = {
                search,
                status: filters.status,
                period: filters.period,
                date_from: filters.date_from,
                date_to: filters.date_to,
                ...patch,
            };

            router.get(
                "/sales",
                {
                    search: next.search || undefined,
                    status: next.status !== "all" ? next.status : undefined,
                    period: next.period !== "all" ? next.period : undefined,
                    date_from: next.date_from || undefined,
                    date_to: next.date_to || undefined,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        },
        [search, filters],
    );

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            if (search !== (filters.search ?? "")) {
                applyFilters({ search });
            }
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, applyFilters]);

    const hasActiveFilter = Boolean(
        filters.search ||
        filters.status !== "all" ||
        filters.period !== "all" ||
        filters.date_from ||
        filters.date_to,
    );

    function handleResetFilters() {
        setSearch("");
        router.get("/sales", {}, { preserveState: true, replace: true });
    }

    return (
        <>
            <Head title="Sales History" />

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-5 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold text-foreground">
                            Sales History
                        </h1>
                        <p className="text-xs font-normal text-muted-foreground">
                            Review completed POS transactions, inspect receipts,
                            and manage voided orders.
                        </p>
                    </div>

                    <Link
                        href="/transactions"
                        className="inline-flex min-h-9 items-center gap-2 rounded-[8px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                    >
                        <ShoppingCart className="size-4" />
                        New Transaction
                    </Link>
                </div>

                {/* KPI Summary Cards */}
                <SalesStats stats={stats} />

                {/* Search & Filter Toolbar */}
                <div className="flex flex-col gap-3 rounded-[12px] border border-border bg-card p-3.5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full lg:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search order ID, cashier, product..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-9 rounded-[8px] bg-background pr-8 pl-9"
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

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Period Pills */}
                        <div className="flex flex-wrap items-center gap-1 rounded-[8px] border border-border bg-background p-1">
                            {PERIOD_TABS.map((tab) => {
                                const active = filters.period === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() =>
                                            applyFilters({
                                                period: tab.id,
                                                date_from: "",
                                                date_to: "",
                                            })
                                        }
                                        className={`rounded-[4px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                                            active
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Status Pills */}
                        <div className="flex flex-wrap items-center gap-1 rounded-[8px] border border-border bg-background p-1">
                            {STATUS_TABS.map((tab) => {
                                const active = filters.status === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() =>
                                            applyFilters({ status: tab.id })
                                        }
                                        className={`rounded-[4px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                                            active
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Sales Table */}
                <SalesTable
                    sales={sales}
                    hasActiveFilter={hasActiveFilter}
                    onResetFilters={handleResetFilters}
                    onInspect={(sale) => setSelectedSale(sale)}
                />

                {/* Detail & Void Modal */}
                <SaleDetailModal
                    sale={selectedSale}
                    open={selectedSale !== null}
                    onClose={() => setSelectedSale(null)}
                />
            </div>
        </>
    );
}

SalesHistoryIndex.layout = {
    breadcrumbs,
};
