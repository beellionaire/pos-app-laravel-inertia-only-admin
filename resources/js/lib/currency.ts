export interface CurrencyConfig {
    base_currency: string;
    code: string;
    locale: string;
    symbol: string;
    decimals: number;
    exchange_rate: number;
    auto_detect: boolean;
    auto_rate: boolean;
    rate_updated_at?: string | null;
}

export interface CurrencyPreset {
    code: string;
    name: string;
    locale: string;
    symbol: string;
    decimals: number;
}

export const CURRENCY_PRESETS: CurrencyPreset[] = [
    {
        code: "IDR",
        name: "Indonesian Rupiah",
        locale: "id-ID",
        symbol: "Rp",
        decimals: 0,
    },
    {
        code: "USD",
        name: "US Dollar",
        locale: "en-US",
        symbol: "$",
        decimals: 2,
    },
    {
        code: "SGD",
        name: "Singapore Dollar",
        locale: "en-SG",
        symbol: "S$",
        decimals: 2,
    },
    {
        code: "MYR",
        name: "Malaysian Ringgit",
        locale: "ms-MY",
        symbol: "RM",
        decimals: 2,
    },
    { code: "EUR", name: "Euro", locale: "de-DE", symbol: "€", decimals: 2 },
    {
        code: "GBP",
        name: "British Pound",
        locale: "en-GB",
        symbol: "£",
        decimals: 2,
    },
    {
        code: "JPY",
        name: "Japanese Yen",
        locale: "ja-JP",
        symbol: "¥",
        decimals: 0,
    },
    {
        code: "AUD",
        name: "Australian Dollar",
        locale: "en-AU",
        symbol: "A$",
        decimals: 2,
    },
];

const TIMEZONE_TO_CURRENCY: Record<string, string> = {
    "Asia/Jakarta": "IDR",
    "Asia/Pontianak": "IDR",
    "Asia/Makassar": "IDR",
    "Asia/Jayapura": "IDR",
    "Asia/Singapore": "SGD",
    "Asia/Kuala_Lumpur": "MYR",
    "Asia/Kuching": "MYR",
    "Asia/Tokyo": "JPY",
    "Europe/London": "GBP",
    "Europe/Berlin": "EUR",
    "Europe/Paris": "EUR",
    "Europe/Amsterdam": "EUR",
    "Australia/Sydney": "AUD",
    "Australia/Melbourne": "AUD",
};

const LOCALE_TO_CURRENCY: Record<string, string> = {
    id: "IDR",
    ms: "MYR",
    ja: "JPY",
    gb: "GBP",
    sg: "SGD",
    au: "AUD",
    de: "EUR",
    fr: "EUR",
};

export function detectBrowserCurrency(): CurrencyPreset {
    if (typeof window === "undefined") {
        return CURRENCY_PRESETS[0];
    }

    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && TIMEZONE_TO_CURRENCY[tz]) {
            const matched = CURRENCY_PRESETS.find(
                (c) => c.code === TIMEZONE_TO_CURRENCY[tz],
            );
            if (matched) return matched;
        }

        const lang = navigator.language || "id-ID";
        const [languagePart, regionPart] = lang.toLowerCase().split("-");
        const codeFromLocale =
            (regionPart && LOCALE_TO_CURRENCY[regionPart]) ||
            LOCALE_TO_CURRENCY[languagePart];

        if (codeFromLocale) {
            const matched = CURRENCY_PRESETS.find(
                (c) => c.code === codeFromLocale,
            );
            if (matched) return matched;
        }
    } catch {
        // Fallback jika API browser dibatasi
    }

    return CURRENCY_PRESETS[0];
}

export function convertAmount(
    baseAmount: number | string,
    exchangeRate = 1,
): number {
    const numeric = Number(baseAmount) || 0;
    const rate = Number(exchangeRate) > 0 ? Number(exchangeRate) : 1;
    return numeric * rate;
}

export function formatRawCurrency(
    displayAmount: number,
    config: Pick<CurrencyConfig, "code" | "locale" | "decimals">,
): string {
    return new Intl.NumberFormat(config.locale, {
        style: "currency",
        currency: config.code,
        minimumFractionDigits: config.decimals,
        maximumFractionDigits: config.decimals,
    }).format(displayAmount);
}

export function formatMoney(
    baseAmount: number | string,
    config: Pick<CurrencyConfig, "code" | "locale" | "decimals"> & {
        exchange_rate?: number;
    },
): string {
    const converted = convertAmount(baseAmount, config.exchange_rate ?? 1);
    return formatRawCurrency(converted, config);
}
