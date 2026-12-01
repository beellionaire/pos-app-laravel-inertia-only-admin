import { ReactNode } from "react";
import { Link } from "@inertiajs/react";
import { CheckCircle2, Receipt, ShieldCheck, Store } from "lucide-react";
import AppLogo from "@/components/app-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { home } from "@/routes";

interface AuthSplitLayoutProps {
    children: ReactNode;
    title: string;
    description: string;
}

export function AuthSplitLayout({
    children,
    title,
    description,
}: AuthSplitLayoutProps) {
    return (
        <div className="grid min-h-screen w-full bg-background text-foreground lg:grid-cols-2">
            {/* Left 50%: Warm Tonal Brand & Operational POS Preview */}
            <aside className="hidden flex-col justify-between border-r border-border bg-sidebar p-8 xl:p-12 lg:flex">
                <div className="flex items-center justify-between">
                    <Link
                        href={home()}
                        className="inline-flex rounded-md focus-visible:outline-2"
                    >
                        <AppLogo />
                    </Link>

                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground">
                        <span className="size-1.5 rounded-full bg-success" />
                        POS v1.0 Ready
                    </span>
                </div>

                {/* Operational POS System Preview Card (Flat Design) */}
                <div className="mx-auto my-auto w-full max-w-md space-y-6">
                    <div className="space-y-2">
                        <p className="text-xs font-semibold text-primary dark:text-primary-strong">
                            POINT OF SALE TERMINAL
                        </p>
                        <h2 className="text-2xl font-semibold text-sidebar-foreground">
                            Fast checkout, real-time inventory, and clear daily
                            reporting.
                        </h2>
                        <p className="text-sm font-normal text-muted-foreground">
                            Sign in to open your cashier register, manage active
                            catalog stock, and track store revenue.
                        </p>
                    </div>

                    {/* Flat Register Summary Widget */}
                    <div className="rounded-[12px] border border-border bg-card p-5">
                        <div className="flex items-center justify-between border-b border-border pb-3.5">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                    <Store className="size-4" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-card-foreground">
                                        Main Counter Register
                                    </p>
                                    <p className="text-xs font-normal text-muted-foreground">
                                        Shift #01 • Auto-sync enabled
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-sm bg-success/12 px-2 py-0.5 text-xs font-medium text-success">
                                Online
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 py-4">
                            <div className="rounded-md border border-border bg-secondary/60 p-3">
                                <p className="text-xs font-medium text-muted-foreground">
                                    Catalog Status
                                </p>
                                <p className="mt-1 font-mono text-base font-semibold text-foreground tabular-nums">
                                    Active & Synced
                                </p>
                            </div>

                            <div className="rounded-md border border-border bg-secondary/60 p-3">
                                <p className="text-xs font-medium text-muted-foreground">
                                    Payment Methods
                                </p>
                                <p className="mt-1 font-mono text-base font-semibold text-foreground tabular-nums">
                                    Cash • QRIS • Card
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-border pt-3.5 text-xs text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="size-3.5 shrink-0 text-success" />
                                <span>
                                    Instant stock deduction on every completed
                                    order
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Receipt className="size-3.5 shrink-0 text-primary" />
                                <span>
                                    Passkey & credential-protected cashier
                                    sessions
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-4 text-primary" />
                        Encrypted session authentication
                    </span>
                    <span>Laravel POS</span>
                </div>
            </aside>

            {/* Right 50%: Clean Form Surface */}
            <main className="flex flex-col justify-between p-6 sm:p-10">
                {/* Top Bar: Mobile Logo & Theme Toggle */}
                <header className="flex items-center justify-between lg:justify-end">
                    <Link
                        href={home()}
                        className="inline-flex rounded-md lg:hidden"
                    >
                        <AppLogo />
                    </Link>

                    <ThemeToggle />
                </header>

                {/* Centered Auth Form Container */}
                <div className="mx-auto my-auto w-full max-w-100 py-8">
                    <div className="mb-6 space-y-1.5">
                        <h1 className="text-2xl font-semibold text-foreground">
                            {title}
                        </h1>
                        <p className="text-sm font-normal text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    {children}
                </div>

                {/* Subtle Bottom Spacer / Footer */}
                <footer className="text-center text-xs text-muted-foreground lg:text-right">
                    Point of Sale Management System
                </footer>
            </main>
        </div>
    );
}
