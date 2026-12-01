import { useCallback, useEffect, useMemo, useRef } from "react";
import { router, usePage } from "@inertiajs/react";
import {
    convertAmount,
    CurrencyConfig,
    detectBrowserCurrency,
    formatMoney,
    formatRawCurrency,
} from "@/lib/currency";

export function useCurrency() {
    const page = usePage<{ currency?: CurrencyConfig }>();
    const serverCurrency = page.props.currency;
    const hasSyncedRef = useRef(false);

    const activeCurrency: CurrencyConfig = useMemo(() => {
        if (serverCurrency) return serverCurrency;
        const detected = detectBrowserCurrency();
        return {
            base_currency: "USD",
            code: detected.code,
            locale: detected.locale,
            symbol: detected.symbol,
            decimals: detected.decimals,
            exchange_rate: detected.code === "USD" ? 1 : 16200,
            auto_detect: true,
            auto_rate: true,
        };
    }, [serverCurrency]);

    useEffect(() => {
        if (hasSyncedRef.current || !serverCurrency?.auto_detect) return;

        const detected = detectBrowserCurrency();
        if (detected.code !== serverCurrency.code) {
            hasSyncedRef.current = true;
            router.post(
                "/settings/currency",
                {
                    base_currency: serverCurrency.base_currency,
                    code: detected.code,
                    locale: detected.locale,
                    symbol: detected.symbol,
                    decimals: detected.decimals,
                    auto_detect: true,
                    auto_rate: serverCurrency.auto_rate ?? true,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                },
            );
        }
    }, [serverCurrency]);

    // Mengonversi nominal dari base_currency -> activeCurrency lalu memformatnya
    const format = useCallback(
        (baseAmount: number | string) =>
            formatMoney(baseAmount, activeCurrency),
        [activeCurrency],
    );

    // Memformat nominal yang SUDAH dalam satuan mata uang tampilan (mis. kembalian tunai)
    const formatDisplay = useCallback(
        (displayAmount: number) =>
            formatRawCurrency(displayAmount, activeCurrency),
        [activeCurrency],
    );

    // Mengonversi angka mentah dari base_currency -> activeCurrency
    const convert = useCallback(
        (baseAmount: number | string) =>
            convertAmount(baseAmount, activeCurrency.exchange_rate),
        [activeCurrency.exchange_rate],
    );

    const isZeroDecimal = activeCurrency.decimals === 0;
    const inputStep = isZeroDecimal ? "1" : "0.01";
    const inputMin = "0";

    return {
        currency: activeCurrency,
        rate: Number(activeCurrency.exchange_rate) || 1,
        baseCurrency: activeCurrency.base_currency || "USD",
        format,
        formatDisplay,
        convert,
        symbol: activeCurrency.symbol,
        code: activeCurrency.code,
        isZeroDecimal,
        inputStep,
        inputMin,
    };
}
