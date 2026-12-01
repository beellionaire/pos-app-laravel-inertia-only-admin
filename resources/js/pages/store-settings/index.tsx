import { useCallback, useState } from "react";
import { Head } from "@inertiajs/react";
import { CurrencyConfig } from "@/lib/currency";
import { StoreProfileSection } from "@/components/store-settings/store-profile-section";
import { CurrencySetupSection } from "@/components/store-settings/currency-setup-section";
import { PosOperationsSection } from "@/components/store-settings/pos-operations-section";
import { ReceiptPreviewCard } from "@/components/store-settings/receipt-preview-card";
import {
    DEFAULT_STORE_CONFIG,
    StoreConfig,
} from "@/components/store-settings/types";
import { Link } from "@inertiajs/react";
import { Palette } from "lucide-react";

interface Props {
    store?: StoreConfig;
    currency: CurrencyConfig;
}

export default function StoreSettingsIndex({
    store = DEFAULT_STORE_CONFIG,
    currency,
}: Props) {
    const [previewStore, setPreviewStore] = useState<StoreConfig>(store);

    const handlePreviewChange = useCallback((patch: Partial<StoreConfig>) => {
        setPreviewStore((prev) => ({ ...prev, ...patch }));
    }, []);

    return (
        <>
            <Head title="Store Settings" />

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold text-foreground">
                            Store Settings
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Configure store identity, currency preferences, tax
                            rules, and receipt layout.
                        </p>
                    </div>
                </div>

                {/* 2-Column Workspace: Settings Forms (Left) + Live Receipt Preview (Right) */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <StoreProfileSection
                            store={store}
                            onPreviewChange={handlePreviewChange}
                        />

                        <CurrencySetupSection currency={currency} />

                        <PosOperationsSection
                            store={store}
                            onPreviewChange={handlePreviewChange}
                        />
                    </div>

                    <div className="lg:col-span-4">
                        <ReceiptPreviewCard store={previewStore} />
                    </div>
                </div>
            </div>
        </>
    );
}

StoreSettingsIndex.layout = {
    breadcrumbs: [{ title: "Store Settings", href: "/store-settings" }],
};
