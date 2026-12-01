import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

import { Category, Product } from "@/types";
import { useCurrency } from "@/hooks/use-currency";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Props {
    categories: Category[];
    product?: Product | null;
    onClose: () => void;
}

function resolveImageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("/") ||
        path.startsWith("blob:")
    ) {
        return path;
    }
    return `/storage/${path}`;
}

export default function ProductFormModal({
    categories = [],
    product,
    onClose,
}: Props) {
    const uid = useId();
    const { symbol, isZeroDecimal, convert, rate } = useCurrency();
    const activeRate = rate > 0 ? rate : 1;

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(() =>
        resolveImageUrl(product?.image),
    );

    const initialDisplayPrice =
        product?.price !== undefined && product?.price !== null
            ? isZeroDecimal
                ? String(Math.round(convert(Number(product.price))))
                : String(Number(convert(Number(product.price)).toFixed(2)))
            : "";

    const { data, setData, post, processing, errors, reset, transform } =
        useForm({
            _method: product ? "put" : "post",
            name: product?.name ?? "",
            category_id: product?.category_id
                ? String(product.category_id)
                : "",
            description: product?.description ?? "",
            price: initialDisplayPrice,
            stock: product?.stock !== undefined ? String(product.stock) : "",
            is_active: Boolean(product?.is_active ?? true),
            image: null as File | null,
        });

    useEffect(() => {
        if (!data.image) return;
        const objectUrl = URL.createObjectURL(data.image);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [data.image]);

    function handleFileChange(file: File | null) {
        if (file && file.size > 5 * 1024 * 1024) {
            toast.error("Ukuran gambar maksimal 5 MB.");
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            return;
        }

        setData("image", file);
        if (!file) {
            setPreviewUrl(resolveImageUrl(product?.image));
        }
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        const url = product ? `/products/${product.id}` : "/products";

        transform((formData) => {
            const numericPrice = parseFloat(formData.price);
            const basePrice =
                !Number.isNaN(numericPrice) && numericPrice > 0
                    ? Number((numericPrice / activeRate).toFixed(4))
                    : formData.price;

            return {
                ...formData,
                price: String(basePrice),
            };
        });

        post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    product
                        ? "Product updated successfully"
                        : "Product created successfully",
                );
                reset();
                onClose();
            },
        });
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="rounded-[12px] border-border bg-card sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold text-foreground">
                        {product ? "Edit Product" : "Add New Product"}
                    </DialogTitle>
                    <DialogDescription className="text-xs font-normal text-muted-foreground">
                        {product
                            ? "Update product details, stock levels, and POS visibility."
                            : "Fill in the details below to add a new item to your POS catalog."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4 pt-1">
                    {/* Image Upload */}
                    <div className="space-y-1.5">
                        <Label
                            htmlFor={`${uid}-image`}
                            className="text-xs font-medium text-foreground"
                        >
                            Product Image (Optional)
                        </Label>
                        <input
                            id={`${uid}-image`}
                            name="image"
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) =>
                                handleFileChange(e.target.files?.[0] ?? null)
                            }
                        />

                        {previewUrl ? (
                            <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-[8px] border border-border bg-muted/40">
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="h-full w-full object-contain p-2"
                                />
                                <div className="absolute right-2 bottom-2 flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        className="h-7 rounded-[4px] border border-border px-2.5 text-xs font-medium"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                    >
                                        Change
                                    </Button>
                                    {data.image && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="destructive"
                                            aria-label="Remove selected image"
                                            className="size-7 rounded-[4px] p-0"
                                            onClick={() => {
                                                handleFileChange(null);
                                                if (fileInputRef.current) {
                                                    fileInputRef.current.value =
                                                        "";
                                                }
                                            }}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="flex h-28 w-full flex-col items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-input bg-muted/30 text-muted-foreground transition-colors duration-150 hover:border-primary hover:bg-secondary/60 hover:text-foreground"
                            >
                                <ImagePlus className="size-5 text-primary" />
                                <span className="text-xs font-medium">
                                    Click to upload product photo
                                </span>
                                <span className="text-xs font-normal text-muted-foreground">
                                    PNG, JPG, or WEBP (Max 5MB)
                                </span>
                            </button>
                        )}
                        <InputError message={errors.image} />
                    </div>

                    {/* Name & Category */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label
                                htmlFor={`${uid}-name`}
                                className="text-xs font-medium"
                            >
                                Product Name
                            </Label>
                            <Input
                                id={`${uid}-name`}
                                name="name"
                                placeholder="e.g. Caramel Macchiato"
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                className="h-9 rounded-[8px] bg-background"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor={`${uid}-category`}
                                className="text-xs font-medium"
                            >
                                Category
                            </Label>
                            <Select
                                value={data.category_id || undefined}
                                onValueChange={(v) => setData("category_id", v)}
                            >
                                <SelectTrigger
                                    id={`${uid}-category`}
                                    className="h-9 rounded-[8px] bg-background"
                                >
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent className="rounded-[8px]">
                                    {categories.map((c) => (
                                        <SelectItem
                                            key={c.id}
                                            value={String(c.id)}
                                        >
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.category_id} />
                        </div>
                    </div>

                    {/* Price & Stock */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label
                                htmlFor={`${uid}-price`}
                                className="text-xs font-medium"
                            >
                                Price
                            </Label>
                            <div className="relative">
                                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs font-medium text-muted-foreground">
                                    {symbol}
                                </span>
                                <Input
                                    id={`${uid}-price`}
                                    name="price"
                                    type="number"
                                    step={isZeroDecimal ? "1" : "0.01"}
                                    min="0"
                                    placeholder={
                                        isZeroDecimal ? "25000" : "0.00"
                                    }
                                    value={data.price}
                                    onChange={(e) =>
                                        setData("price", e.target.value)
                                    }
                                    className="h-9 rounded-[8px] bg-background pl-9 font-mono tabular-nums"
                                />
                            </div>
                            <InputError message={errors.price} />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor={`${uid}-stock`}
                                className="text-xs font-medium"
                            >
                                Stock Quantity
                            </Label>
                            <Input
                                id={`${uid}-stock`}
                                name="stock"
                                type="number"
                                min="0"
                                placeholder="0"
                                value={data.stock}
                                onChange={(e) =>
                                    setData("stock", e.target.value)
                                }
                                className="h-9 rounded-[8px] bg-background font-mono tabular-nums"
                            />
                            <InputError message={errors.stock} />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <Label
                            htmlFor={`${uid}-description`}
                            className="text-xs font-medium"
                        >
                            Description
                        </Label>
                        <Textarea
                            id={`${uid}-description`}
                            name="description"
                            rows={2}
                            placeholder="Short notes or ingredients (optional)..."
                            value={data.description}
                            onChange={(e) =>
                                setData("description", e.target.value)
                            }
                            className="rounded-[8px] bg-background"
                        />
                        <InputError message={errors.description} />
                    </div>

                    {/* Toggle Switch Card */}
                    <div
                        onClick={() => setData("is_active", !data.is_active)}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-border bg-muted/40 p-3.5 transition-colors duration-150 hover:bg-secondary/60"
                    >
                        <div className="space-y-0.5">
                            <Label
                                htmlFor={`${uid}-is-active`}
                                className="cursor-pointer text-sm font-medium text-foreground"
                            >
                                Active in POS
                            </Label>
                            <p className="text-xs font-normal text-muted-foreground">
                                {data.is_active
                                    ? "Product is visible and ready for cashier checkout."
                                    : "Product is hidden from the POS cashier screen."}
                            </p>
                        </div>
                        <Switch
                            id={`${uid}-is-active`}
                            checked={data.is_active}
                            onCheckedChange={(checked) =>
                                setData("is_active", checked)
                            }
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex justify-end gap-2 border-t border-border pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={processing}
                            className="min-h-9 rounded-[8px]"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground hover:bg-primary-strong dark:hover:opacity-90"
                        >
                            {processing && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}
                            {processing
                                ? "Saving..."
                                : product
                                  ? "Update Product"
                                  : "Create Product"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
