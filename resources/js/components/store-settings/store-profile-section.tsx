import { FormEvent, useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { ImagePlus, Loader2, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StoreConfig } from "./types";

interface Props {
    store: StoreConfig;
    onPreviewChange: (patch: Partial<StoreConfig>) => void;
}

function resolveLogoUrl(path?: string | null): string | null {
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

export function StoreProfileSection({ store, onPreviewChange }: Props) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewLogo, setPreviewLogo] = useState<string | null>(() =>
        resolveLogoUrl(store.logo),
    );

    const { data, setData, post, processing, errors } = useForm({
        name: store.name ?? "Laravel POS",
        tagline: store.tagline ?? "",
        phone: store.phone ?? "",
        email: store.email ?? "",
        address: store.address ?? "",
        logo: null as File | null,
        remove_logo: false,
    });

    useEffect(() => {
        if (!data.logo) return;
        const objectUrl = URL.createObjectURL(data.logo);
        setPreviewLogo(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [data.logo]);

    function handleFieldChange<K extends keyof typeof data>(
        key: K,
        value: (typeof data)[K],
    ) {
        setData(key, value);
        if (
            key === "name" ||
            key === "tagline" ||
            key === "phone" ||
            key === "email" ||
            key === "address"
        ) {
            onPreviewChange({ [key]: value as string });
        }
    }

    function handleLogoSelect(file: File | null) {
        setData((prev) => ({
            ...prev,
            logo: file,
            remove_logo: false,
        }));
        if (!file) {
            setPreviewLogo(resolveLogoUrl(store.logo));
        }
    }

    function handleRemoveLogo() {
        setData((prev) => ({
            ...prev,
            logo: null,
            remove_logo: true,
        }));
        setPreviewLogo(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        post("/store-settings/profile", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Store profile updated");
            },
        });
    }

    return (
        <section className="rounded-[12px] border border-border bg-card">
            <div className="flex items-start gap-3 border-b border-border px-6 py-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-secondary text-primary">
                    <Store className="size-4.5" />
                </div>
                <div className="space-y-0.5">
                    <h2 className="text-base font-semibold text-foreground">
                        Store Identity & Contact
                    </h2>
                    <p className="text-xs font-normal text-muted-foreground">
                        Displayed in the application header, sidebar, and
                        printed customer receipts.
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="space-y-5 p-6">
                {/* Store Logo */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                            handleLogoSelect(e.target.files?.[0] ?? null)
                        }
                    />

                    {previewLogo ? (
                        <img
                            src={previewLogo}
                            alt={data.name}
                            className="size-16 shrink-0 rounded-[8px] border border-border bg-muted object-cover"
                        />
                    ) : (
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-[8px] border border-dashed border-input bg-muted/40 text-muted-foreground">
                            <ImagePlus className="size-5 text-primary" />
                        </div>
                    )}

                    <div className="space-y-2">
                        <div>
                            <p className="text-xs font-semibold text-foreground">
                                Store Logo (Optional)
                            </p>
                            <p className="text-xs font-normal text-muted-foreground">
                                Square PNG, JPG, or WEBP recommended (Max 2MB).
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => fileInputRef.current?.click()}
                                className="h-8 rounded-[4px] text-xs font-medium"
                            >
                                {previewLogo ? "Change Logo" : "Upload Logo"}
                            </Button>

                            {previewLogo && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleRemoveLogo}
                                    className="h-8 rounded-[4px] text-xs font-medium text-destructive hover:bg-destructive/12 hover:text-destructive"
                                >
                                    <Trash2 className="mr-1.5 size-3.5" />
                                    Remove
                                </Button>
                            )}
                        </div>
                        <InputError message={errors.logo} />
                    </div>
                </div>

                {/* Name & Tagline */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="store-name"
                            className="text-xs font-medium text-foreground"
                        >
                            Store Name
                        </Label>
                        <Input
                            id="store-name"
                            placeholder="e.g. Kopi Senja Roastery"
                            value={data.name}
                            onChange={(e) =>
                                handleFieldChange("name", e.target.value)
                            }
                            className="h-9 rounded-[8px] bg-background"
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="store-tagline"
                            className="text-xs font-medium text-foreground"
                        >
                            Tagline / Branch
                        </Label>
                        <Input
                            id="store-tagline"
                            placeholder="e.g. Main Branch • Point of Sale"
                            value={data.tagline}
                            onChange={(e) =>
                                handleFieldChange("tagline", e.target.value)
                            }
                            className="h-9 rounded-[8px] bg-background"
                        />
                        <InputError message={errors.tagline} />
                    </div>
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="store-phone"
                            className="text-xs font-medium text-foreground"
                        >
                            Phone Number
                        </Label>
                        <Input
                            id="store-phone"
                            placeholder="e.g. +62 812-3456-7890"
                            value={data.phone}
                            onChange={(e) =>
                                handleFieldChange("phone", e.target.value)
                            }
                            className="h-9 rounded-[8px] bg-background font-mono"
                        />
                        <InputError message={errors.phone} />
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="store-email"
                            className="text-xs font-medium text-foreground"
                        >
                            Store Email
                        </Label>
                        <Input
                            id="store-email"
                            type="email"
                            placeholder="e.g. cashier@store.com"
                            value={data.email}
                            onChange={(e) =>
                                handleFieldChange("email", e.target.value)
                            }
                            className="h-9 rounded-[8px] bg-background"
                        />
                        <InputError message={errors.email} />
                    </div>
                </div>

                {/* Address */}
                <div className="space-y-1.5">
                    <Label
                        htmlFor="store-address"
                        className="text-xs font-medium text-foreground"
                    >
                        Store Address
                    </Label>
                    <Textarea
                        id="store-address"
                        rows={2}
                        placeholder="Street address, city, postal code..."
                        value={data.address}
                        onChange={(e) =>
                            handleFieldChange("address", e.target.value)
                        }
                        className="rounded-[8px] bg-background"
                    />
                    <InputError message={errors.address} />
                </div>

                <div className="flex justify-end border-t border-border pt-4">
                    <Button
                        type="submit"
                        disabled={processing}
                        className="min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground hover:bg-primary-strong dark:hover:opacity-90"
                    >
                        {processing && (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                        )}
                        {processing ? "Saving..." : "Save Store Profile"}
                    </Button>
                </div>
            </form>
        </section>
    );
}
