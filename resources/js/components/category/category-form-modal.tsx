import { FormEvent } from "react";
import { useForm } from "@inertiajs/react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Category } from "@/types";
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

interface Props {
    category?: Category | null;
    onClose: () => void;
}

export default function CategoryFormModal({ category, onClose }: Props) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: category?.name ?? "",
        description: category?.description ?? "",
    });

    function submit(e: FormEvent) {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    category ? "Category updated" : "Category created",
                );
                reset();
                onClose();
            },
        };

        if (category) {
            put(`/categories/${category.id}`, options);
        } else {
            post("/categories", options);
        }
    }

    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="rounded-[12px] border-border bg-card sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold text-foreground">
                        {category ? "Edit Category" : "Add New Category"}
                    </DialogTitle>
                    <DialogDescription className="text-xs font-normal text-muted-foreground">
                        {category
                            ? "Update the category name or description."
                            : "Create a group to organize items on your POS terminal."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4 pt-1">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="cat-name"
                            className="text-xs font-medium text-foreground"
                        >
                            Name
                        </Label>
                        <Input
                            id="cat-name"
                            autoFocus
                            placeholder="e.g. Specialty Coffee"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            className="h-9 rounded-[8px] bg-background"
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="cat-desc"
                            className="text-xs font-medium text-foreground"
                        >
                            Description (Optional)
                        </Label>
                        <Textarea
                            id="cat-desc"
                            rows={3}
                            placeholder="Short description for this category..."
                            value={data.description}
                            onChange={(e) =>
                                setData("description", e.target.value)
                            }
                            className="rounded-[8px] bg-background"
                        />
                        <InputError message={errors.description} />
                    </div>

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
                                : category
                                  ? "Update"
                                  : "Create"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
