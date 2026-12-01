import { usePage } from "@inertiajs/react";
import AppLogoIcon from "./app-logo-icon";
import type { StoreConfig } from "./store-settings/types";

export default function AppLogo() {
    const { store } = usePage<{ store?: StoreConfig }>().props;
    const storeName = store?.name?.trim() || "Laravel POS";
    const storeTagline = store?.tagline?.trim() || "Point of Sale";
    const logoSrc = store?.logo
        ? store.logo.startsWith("http") || store.logo.startsWith("/")
            ? store.logo
            : `/storage/${store.logo}`
        : null;

    return (
        <div className="flex items-center gap-3">
            {logoSrc ? (
                <img
                    src={logoSrc}
                    alt={storeName}
                    className="aspect-square size-8 shrink-0 rounded-[8px] border border-sidebar-border object-cover"
                />
            ) : (
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-primary-foreground">
                    <AppLogoIcon className="size-4.5 fill-current" />
                </div>
            )}

            <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-semibold text-sidebar-foreground">
                    {storeName}
                </span>
                <span className="truncate text-xs font-medium text-muted-foreground">
                    {storeTagline}
                </span>
            </div>
        </div>
    );
}
