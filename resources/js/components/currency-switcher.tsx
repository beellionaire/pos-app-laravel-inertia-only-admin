import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { Check, Coins, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCurrency } from "@/hooks/use-currency";
import {
    CURRENCY_PRESETS,
    CurrencyPreset,
    detectBrowserCurrency,
    formatMoney,
} from "@/lib/currency";

export function CurrencySwitcher() {
    const { currency } = useCurrency();
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    // const detectedPreset = detectBrowserCurrency();
    const [detectedPreset, setDetectedPreset] = useState<CurrencyPreset>(
        CURRENCY_PRESETS[0],
    );

    useEffect(() => {
        setDetectedPreset(detectBrowserCurrency());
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
                            ? `Auto-detected currency: ${preset.code} (${preset.symbol})`
                            : `Store currency set to ${preset.code} (${preset.symbol})`,
                    );
                    setOpen(false);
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    aria-label="Currency settings"
                    title="Setup Store Currency"
                    className="h-9 gap-1.5 rounded-[8px] border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-secondary"
                >
                    <Coins className="size-3.5 text-primary" />
                    <span className="font-mono">{currency.code}</span>
                    {currency.auto_detect && (
                        <span className="hidden rounded-[4px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline">
                            Auto
                        </span>
                    )}
                </Button>
            </DialogTrigger>

            <DialogContent className="rounded-[12px] border-border bg-card sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold text-foreground">
                        Store Currency Setup
                    </DialogTitle>
                    <DialogDescription className="text-xs font-normal text-muted-foreground">
                        Configure how prices, totals, and reports are formatted
                        across your POS terminal.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-1">
                    {/* Auto-Detect Toggle */}
                    <div
                        onClick={() => handleToggleAuto(!currency.auto_detect)}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-border bg-muted/40 p-3.5 transition-colors duration-150 hover:bg-secondary/60"
                    >
                        <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                                <Sparkles className="size-3.5 text-primary" />
                                <Label
                                    htmlFor="auto-currency"
                                    className="cursor-pointer text-sm font-semibold text-foreground"
                                >
                                    Automatic Region Detection
                                </Label>
                            </div>
                            <p className="text-xs font-normal text-muted-foreground">
                                Detected from device:{" "}
                                <strong className="font-semibold text-foreground">
                                    {detectedPreset.code} (
                                    {detectedPreset.symbol})
                                </strong>
                            </p>
                        </div>

                        <Switch
                            id="auto-currency"
                            checked={currency.auto_detect}
                            disabled={saving}
                            onCheckedChange={handleToggleAuto}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {/* Manual Preset Grid */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground">
                                Available Currencies
                            </span>
                            {saving && (
                                <span className="inline-flex items-center gap-1 text-xs text-primary">
                                    <Loader2 className="size-3 animate-spin" />
                                    Updating...
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            {CURRENCY_PRESETS.map((preset) => {
                                const isSelected =
                                    currency.code === preset.code;
                                const samplePrice =
                                    preset.decimals === 0 ? 25000 : 25;

                                return (
                                    <button
                                        key={preset.code}
                                        type="button"
                                        disabled={saving}
                                        onClick={() =>
                                            saveCurrency(preset, false)
                                        }
                                        className={`flex flex-col justify-between gap-1.5 rounded-[8px] border p-3 text-left transition-colors duration-150 ${
                                            isSelected
                                                ? "border-primary bg-primary-soft/50"
                                                : "border-border bg-background hover:border-primary/40 hover:bg-secondary/50"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-xs font-semibold text-foreground">
                                                {preset.code} ({preset.symbol})
                                            </span>
                                            {isSelected && (
                                                <Check className="size-3.5 text-primary" />
                                            )}
                                        </div>

                                        <p className="truncate text-[11px] text-muted-foreground">
                                            {preset.name}
                                        </p>

                                        <p className="font-mono text-xs font-semibold text-primary tabular-nums dark:text-primary-strong">
                                            {formatMoney(samplePrice, preset)}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
