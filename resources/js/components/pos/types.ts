import { useCallback, useMemo, useReducer } from "react";
import { Product } from "@/types";

export type PaymentMethod = "Cash" | "QRIS" | "Card";

export interface PosCartItem {
    product: Product;
    quantity: number;
}

type CartAction =
    | { type: "ADD"; product: Product }
    | { type: "REMOVE"; productId: number }
    | { type: "SET_QTY"; productId: number; quantity: number }
    | { type: "CLEAR" };

export const formatCurrency = (value: number | string) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(Number(value) || 0);

export function resolveProductImage(path?: string | null): string | null {
    if (!path) return null;
    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("/")
    ) {
        return path;
    }
    return `/storage/${path}`;
}

function cartReducer(state: PosCartItem[], action: CartAction): PosCartItem[] {
    switch (action.type) {
        case "ADD": {
            if (action.product.stock <= 0) return state;

            const existing = state.find(
                (i) => i.product.id === action.product.id,
            );

            if (existing) {
                const nextQty = Math.min(
                    existing.quantity + 1,
                    action.product.stock,
                );
                return state.map((i) =>
                    i.product.id === action.product.id
                        ? { ...i, quantity: nextQty }
                        : i,
                );
            }

            return [...state, { product: action.product, quantity: 1 }];
        }

        case "REMOVE":
            return state.filter((i) => i.product.id !== action.productId);

        case "SET_QTY": {
            if (action.quantity <= 0) {
                return state.filter((i) => i.product.id !== action.productId);
            }

            return state.map((i) => {
                if (i.product.id !== action.productId) return i;
                const clampedQty = Math.min(action.quantity, i.product.stock);
                return { ...i, quantity: clampedQty };
            });
        }

        case "CLEAR":
            return [];

        default:
            return state;
    }
}

export function useCart() {
    const [items, dispatch] = useReducer(cartReducer, []);

    const subtotal = useMemo(
        () =>
            items.reduce(
                (sum, item) =>
                    sum + (Number(item.product.price) || 0) * item.quantity,
                0,
            ),
        [items],
    );

    const totalItems = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity, 0),
        [items],
    );

    const addItem = useCallback(
        (product: Product) => dispatch({ type: "ADD", product }),
        [],
    );

    const removeItem = useCallback(
        (productId: number) => dispatch({ type: "REMOVE", productId }),
        [],
    );

    const setQuantity = useCallback(
        (productId: number, quantity: number) =>
            dispatch({ type: "SET_QTY", productId, quantity }),
        [],
    );

    const clear = useCallback(() => dispatch({ type: "CLEAR" }), []);

    return {
        items,
        subtotal,
        totalItems,
        addItem,
        removeItem,
        setQuantity,
        clear,
    };
}