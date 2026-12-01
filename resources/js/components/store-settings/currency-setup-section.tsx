import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { Check, Coins, Globe, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    CURRENCY_PRESETS,
    CurrencyConfig,
    CurrencyPreset,
    detectBrowserCurrency,
    formatMoney,
} from "@/lib/currency";

interface Props {
    currency: CurrencyConfig;
}

export function CurrencySetupSection({ currency }: Props) {
    const [saving, setSaving] = useState(false);
    const [detectedPreset, setDetectedPreset] = useState<CurrencyPreset>(
        CURRENCY_PRESETS[0],
    );
    const [browserTimezone, setBrowserTimezone] =
        useState<string>("Asia/Jakarta");

    useEffect(() => {
        setDetectedPreset(detectBrowserCurrency());
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz) setBrowserTimezone(tz);
    }, []);

    function saveCurrency(preset: CurrencyPreset, autoDetect: boolean) {
        setSaving(true);
        router.post(
            "/settings/currency",
            {
                code: preset.code,
                locale: preset.locale,
                symbol: preset.symbol,
                decimals: preset.decimals,
                auto_detect: autoDetect,
            },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    toast.success(
                        autoDetect
                            ? `Auto currency enabled (${preset.code})`
                            : `Currency updated to ${preset.code} (${preset.symbol})`,
                    );
                },
            },
        );
    }

    function handleToggleAuto(checked: boolean) {
        if (checked) {
            saveCurrency(detectedPreset, true);
        } else {
            const currentPreset =
                CURRENCY_PRESETS.find((c) => c.code === currency.code) ??
                detectedPreset;
            saveCurrency(currentPreset, false);
        }
    }

    return (
        <section className="rounded-[12px] border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-4">
                <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-secondary text-primary">
                        <Coins className="size-4.5" />
                    </div>
                    <div className="space-y-0.5">
                        <h2 className="text-base font-semibold text-foreground">
                            Currency & Regional Format
                        </h2>
                        <p className="text-xs font-normal text-muted-foreground">
                            Automatically detects local currency from device
                            timezone or lets you lock a specific currency.
                        </p>
                    </div>
                </div>

                {saving && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                        <Loader2 className="size-3.5 animate-spin" />
                        Syncing...
                    </span>
                )}
            </div>

            <div className="space-y-5 p-6">
                {/* Automatic Region Detection Card */}
                <div
                    onClick={() => handleToggleAuto(!currency.auto_detect)}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-[8px] border border-border bg-muted/40 p-4 transition-colors duration-150 hover:bg-secondary/60"
                >
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Sparkles className="size-4 text-primary" />
                            <Label
                                htmlFor="settings-auto-currency"
                                className="cursor-pointer text-sm font-semibold text-foreground"
                            >
                                Automatic Currency Detection
                            </Label>
                        </div>
                        <p className="text-xs font-normal text-muted-foreground">
                            Detected timezone:{" "}
                            <span className="font-mono font-medium text-foreground">
                                {browserTimezone}
                            </span>{" "}
                            →{" "}
                            <span className="font-semibold text-primary dark:text-primary-strong">
                                {detectedPreset.code} ({detectedPreset.symbol})
                            </span>
                        </p>
                    </div>

                    <Switch
                        id="settings-auto-currency"
                        checked={currency.auto_detect}
                        disabled={saving}
                        onCheckedChange={handleToggleAuto}
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>

                {/* Currency Preset Selection Grid */}
                <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-muted-foreground">
                            Select Active Currency
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-muted-foreground">
                            <Globe className="size-3.5" />
                            Locale: {currency.locale} ({currency.decimals}{" "}
                            decimals)
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {CURRENCY_PRESETS.map((preset) => {
                            const isSelected = currency.code === preset.code;
                            const sampleAmount =
                                preset.decimals === 0 ? 45000 : 45.5;

                            return (
                                <button
                                    key={preset.code}
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveCurrency(preset, false)}
                                    className={`flex flex-col justify-between gap-2 rounded-[8px] border p-3.5 text-left transition-colors duration-150 ${
                                        isSelected
                                            ? "border-primary bg-primary-soft/50"
                                            : "border-border bg-background hover:border-primary/40 hover:bg-secondary/50"
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-semibold text-foreground">
                                            {preset.code} • {preset.symbol}
                                        </span>
                                        {isSelected && (
                                            <span className="flex size-5 items-center justify-center rounded-[4px] bg-primary text-primary-foreground">
                                                <Check className="size-3" />
                                            </span>
                                        )}
                                    </div>

                                    <p className="truncate text-xs font-normal text-muted-foreground">
                                        {preset.name}
                                    </p>

                                    <p className="border-t border-border pt-2 font-mono text-xs font-semibold text-primary tabular-nums dark:text-primary-strong">
                                        {formatMoney(sampleAmount, preset)}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
