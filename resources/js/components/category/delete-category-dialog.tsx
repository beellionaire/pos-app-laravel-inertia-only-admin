import { router } from "@inertiajs/react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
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
import { CategoryWithCount } from "./types";

interface Props {
    category: CategoryWithCount | null;
    onClose: () => void;
}

export default function DeleteCategoryDialog({ category, onClose }: Props) {
    function confirmDelete() {
        if (!category) return;

        router.delete(`/categories/${category.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`"${category.name}" deleted`);
                onClose();
            },
            onError: () => {
                toast.error("Failed to delete category");
            },
        });
    }

    return (
        <AlertDialog
            open={Boolean(category)}
            onOpenChange={(open) => !open && onClose()}
        >
            <AlertDialogContent className="rounded-[12px] border-border bg-card">
                <AlertDialogHeader>
                    <div className="mb-1 flex size-10 items-center justify-center rounded-[8px] bg-destructive/12 text-destructive">
                        <AlertTriangle className="size-5" />
                    </div>
                    <AlertDialogTitle className="text-base font-semibold text-foreground">
                        Delete Category?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-xs font-normal text-muted-foreground">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-foreground">
                            “{category?.name}”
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
                        Delete Category
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
