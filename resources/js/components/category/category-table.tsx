import { memo } from "react";
import { FolderOpen, Pencil, RotateCcw, Tag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryWithCount } from "./types";

interface Props {
    categories: CategoryWithCount[];
    totalCategories: number;
    hasActiveFilter: boolean;
    onResetFilters: () => void;
    onEdit: (category: CategoryWithCount) => void;
    onDelete: (category: CategoryWithCount) => void;
    onAddClick: () => void;
}

export const CategoryTable = memo(function CategoryTable({
    categories,
    totalCategories,
    hasActiveFilter,
    onResetFilters,
    onEdit,
    onDelete,
    onAddClick,
}: Props) {
    return (
        <div className="overflow-hidden rounded-[12px] border border-border bg-card">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-sm">
                    <thead className="border-b border-border bg-muted/70 text-xs font-semibold text-muted-foreground">
                        <tr>
                            <th className="w-[28%] px-4 py-3 text-left">
                                Name
                            </th>
                            <th className="w-[44%] px-4 py-3 text-left">
                                Description
                            </th>
                            <th className="w-[16%] px-4 py-3 text-right">
                                Products
                            </th>
                            <th className="w-[12%] px-4 py-3 text-right">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                        {categories.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={4}
                                    className="px-4 py-14 text-center"
                                >
                                    <div className="mx-auto flex max-w-xs flex-col items-center gap-2.5">
                                        <div className="flex size-12 items-center justify-center rounded-[8px] border border-border bg-secondary">
                                            <FolderOpen className="size-5 text-primary" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-semibold text-foreground">
                                                No categories found
                                            </p>
                                            <p className="text-xs font-normal text-muted-foreground">
                                                {hasActiveFilter
                                                    ? "No categories match your active search or filter."
                                                    : "Create your first category to organize POS items."}
                                            </p>
                                        </div>
                                        {hasActiveFilter ? (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={onResetFilters}
                                                className="mt-1 min-h-9 rounded-[8px]"
                                            >
                                                <RotateCcw className="mr-1.5 size-3.5" />
                                                Reset Filters
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={onAddClick}
                                                className="mt-1 min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground hover:bg-primary-strong"
                                            >
                                                + Add First Category
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            categories.map((cat) => {
                                const hasProducts = cat.products_count > 0;

                                return (
                                    <tr
                                        key={cat.id}
                                        className="transition-colors duration-150 hover:bg-muted/45"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-border bg-secondary text-primary">
                                                    <Tag className="size-4" />
                                                </div>
                                                <span className="truncate font-semibold text-foreground">
                                                    {cat.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3 text-xs font-normal text-muted-foreground">
                                            {cat.description ? (
                                                <p className="line-clamp-2 max-w-md">
                                                    {cat.description}
                                                </p>
                                            ) : (
                                                <span className="italic opacity-60">
                                                    No description
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <span
                                                className={`inline-flex items-center rounded-[4px] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                                                    hasProducts
                                                        ? "bg-secondary text-secondary-foreground"
                                                        : "bg-muted text-muted-foreground"
                                                }`}
                                            >
                                                {cat.products_count}{" "}
                                                {cat.products_count === 1
                                                    ? "item"
                                                    : "items"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Edit ${cat.name}`}
                                                    className="size-8 rounded-[4px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                                                    onClick={() => onEdit(cat)}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Delete ${cat.name}`}
                                                    className={`size-8 rounded-[4px] ${
                                                        hasProducts
                                                            ? "text-muted-foreground/50 hover:bg-warning/12 hover:text-warning"
                                                            : "text-muted-foreground hover:bg-destructive/12 hover:text-destructive"
                                                    }`}
                                                    onClick={() =>
                                                        onDelete(cat)
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {totalCategories > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
                    <span>
                        Showing{" "}
                        <strong className="font-semibold text-foreground">
                            {categories.length}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-semibold text-foreground">
                            {totalCategories}
                        </strong>{" "}
                        categories
                    </span>

                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="font-medium text-primary hover:underline dark:text-primary-strong"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            )}
        </div>
    );
});
