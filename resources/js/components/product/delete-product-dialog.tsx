import { router } from "@inertiajs/react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Product } from "@/types";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
    product: Product | null;
    onClose: () => void;
}

export default function DeleteProductDialog({ product, onClose }: Props) {
    function confirmDelete() {
        if (!product) return;
        router.delete(`/products/${product.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`"${product.name}" deleted`);
                onClose();
            },
            onError: () => {
                toast.error("Failed to delete product");
            },
        });
    }

    return (
        <AlertDialog
            open={Boolean(product)}
            onOpenChange={(open) => !open && onClose()}
        >
            <AlertDialogContent className="rounded-[12px] border-border bg-card">
                <AlertDialogHeader>
                    <div className="mb-1 flex size-10 items-center justify-center rounded-[8px] bg-destructive/12 text-destructive">
                        <AlertTriangle className="size-5" />
                    </div>
                    <AlertDialogTitle className="text-base font-semibold text-foreground">
                        Delete Product?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-xs font-normal text-muted-foreground">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-foreground">
                            &ldquo;{product?.name}&rdquo;
                        </span>
                        ? This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel className="min-h-9 rounded-[8px]">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={confirmDelete}
                        className="min-h-9 rounded-[8px] bg-destructive font-semibold text-destructive-foreground hover:bg-destructive/90"
                    >
                        Delete Product
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
