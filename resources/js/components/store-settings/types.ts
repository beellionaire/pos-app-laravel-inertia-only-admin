export type ReceiptTemplateId = "vintage" | "modern" | "classic" | "editorial";

export interface ReceiptTemplateOption {
    id: ReceiptTemplateId;
    name: string;
    badge: string;
    description: string;
    paperTone: string;
    accentColor: string;
}

export const RECEIPT_TEMPLATES: ReceiptTemplateOption[] = [
    {
        id: "vintage",
        name: "Vintage Heritage Thermal",
        badge: "Retro Cream",
        description:
            "Textured cream paper with red script branding, dotted item leaders, and classic barcode.",
        paperTone: "#F4EFE6",
        accentColor: "#D92B2B",
    },
    {
        id: "modern",
        name: "Modern Minimalist POS",
        badge: "Clean White",
        description:
            "Crisp white thermal layout with geometric typography, pill badges, and structured total card.",
        paperTone: "#FFFFFF",
        accentColor: "#EA580C",
    },
    {
        id: "classic",
        name: "Classic 80mm Dot-Matrix",
        badge: "High Contrast",
        description:
            "Traditional stark black-and-white retail slip with ASCII dividers and tabular columns.",
        paperTone: "#FAFAFA",
        accentColor: "#111827",
    },
    {
        id: "editorial",
        name: "Warm Espresso Boutique",
        badge: "Cafe & Bistro",
        description:
            "Warm ivory paper with double-rule borders, deep espresso ink, and refined boutique framing.",
        paperTone: "#FAF6F0",
        accentColor: "#78350F",
    },
];

export interface StoreConfig {
    name: string;
    tagline: string;
    phone: string;
    email: string;
    address: string;
    logo: string | null;
    tax_rate: number;
    tax_included: boolean;
    low_stock_threshold: number;
    order_prefix: string;
    receipt_footer: string;
    receipt_template: ReceiptTemplateId;
    show_receipt_address: boolean;
    qris_static_string: string;
    qris_expiry_minutes: number;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
    name: "Laravel POS",
    tagline: "Point of Sale",
    phone: "",
    email: "",
    address: "",
    logo: null,
    tax_rate: 0,
    tax_included: false,
    low_stock_threshold: 5,
    order_prefix: "ORD",
    receipt_footer: "Thank you for your purchase!",
    receipt_template: "vintage",
    show_receipt_address: true,
    qris_static_string: "",
    qris_expiry_minutes: 5,
};
