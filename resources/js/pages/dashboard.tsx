import { Head, Link } from "@inertiajs/react";
import { CalendarDays, Package, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dashboard } from "@/routes";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { TopProducts } from "@/components/dashboard/top-products";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import {
    DashboardProps,
    DEFAULT_STATS,
    DEFAULT_TOP_PRODUCTS,
    DEFAULT_TRANSACTIONS,
    DEFAULT_WEEKLY_REVENUE,
} from "@/components/dashboard/types";

export default function Dashboard({
    stats = DEFAULT_STATS,
    weeklyRevenue = DEFAULT_WEEKLY_REVENUE,
    topProducts = DEFAULT_TOP_PRODUCTS,
    recentTransactions = DEFAULT_TRANSACTIONS,
}: DashboardProps) {
    const todayLabel = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date());

    return (
        <>
            <Head title="Dashboard" />

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                            <CalendarDays className="size-3.5 text-primary" />
                            <span suppressHydrationWarning>{todayLabel}</span>
                        </div>
                        <h1 className="text-2xl font-semibold text-foreground">
                            Store Overview
                        </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <CurrencySwitcher />

                        <Button
                            variant="outline"
                            asChild
                            className="min-h-9 rounded-[8px] border-border bg-card font-medium hover:bg-secondary"
                        >
                            <Link href="/products">
                                <Package className="mr-2 size-4 text-primary" />
                                Manage Products
                            </Link>
                        </Button>

                        <Button
                            asChild
                            className="min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground hover:bg-primary-strong dark:hover:opacity-90"
                        >
                            <Link href="/transactions">
                                <ShoppingCart className="mr-2 size-4" />
                                Open POS
                            </Link>
                        </Button>
                    </div>
                </div>

                <DashboardStats stats={stats} />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <RevenueChart data={weeklyRevenue} />
                    </div>
                    <div>
                        <TopProducts products={topProducts} />
                    </div>
                </div>

                <RecentTransactions transactions={recentTransactions} />
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: "Dashboard",
            href: dashboard(),
        },
    ],
};
