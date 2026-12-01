import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { Head } from "@inertiajs/react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CategoryStats } from "@/components/category/category-stats";
import { CategoryFilters } from "@/components/category/category-filters";
import { CategoryTable } from "@/components/category/category-table";
import {
    CategorySortOption,
    CategoryUsageFilter,
    CategoryWithCount,
} from "@/components/category/types";

const CategoryFormModal = lazy(
    () => import("@/components/category/category-form-modal"),
);
const DeleteCategoryDialog = lazy(
    () => import("@/components/category/delete-category-dialog"),
);

interface Props {
    categories: CategoryWithCount[];
}

export default function CategoryIndex({ categories = [] }: Props) {
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<CategoryWithCount | null>(null);
    const [deleting, setDeleting] = useState<CategoryWithCount | null>(null);

    const [search, setSearch] = useState("");
    const [usageFilter, setUsageFilter] = useState<CategoryUsageFilter>("all");
    const [sortBy, setSortBy] = useState<CategorySortOption>("name_asc");

    const filteredCategories = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        const filtered = categories.filter((cat) => {
            const matchesSearch =
                !keyword ||
                cat.name.toLowerCase().includes(keyword) ||
                (cat.description ?? "").toLowerCase().includes(keyword);

            const matchesUsage =
                usageFilter === "all" ||
                (usageFilter === "in_use" && cat.products_count > 0) ||
                (usageFilter === "empty" && cat.products_count === 0);

            return matchesSearch && matchesUsage;
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case "name_asc":
                    return a.name.localeCompare(b.name);
                case "name_desc":
                    return b.name.localeCompare(a.name);
                case "products_desc":
                    return b.products_count - a.products_count;
                case "products_asc":
                    return a.products_count - b.products_count;
                default:
                    return 0;
            }
        });
    }, [categories, search, usageFilter, sortBy]);

    const hasActiveFilter = Boolean(search.trim()) || usageFilter !== "all";

    const handleResetFilters = useCallback(() => {
        setSearch("");
        setUsageFilter("all");
    }, []);

    const openCreate = useCallback(() => {
        setEditing(null);
        setShowForm(true);
    }, []);

    const openEdit = useCallback((cat: CategoryWithCount) => {
        setEditing(cat);
        setShowForm(true);
    }, []);

    const closeForm = useCallback(() => {
        setShowForm(false);
        setEditing(null);
    }, []);

    const handleDeleteRequest = useCallback((cat: CategoryWithCount) => {
        if (cat.products_count > 0) {
            toast.error(
                `Cannot delete "${cat.name}" because it has ${cat.products_count} products. Reassign them first.`,
            );
            return;
        }
        setDeleting(cat);
    }, []);

    const closeDelete = useCallback(() => {
        setDeleting(null);
    }, []);

    return (
        <>
            <Head title="Categories" />

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold text-foreground">
                            Categories
                        </h1>
                        <p className="text-xs font-normal text-muted-foreground">
                            Organize POS catalog items into clear groups.
                        </p>
                    </div>

                    <Button
                        onClick={openCreate}
                        className="min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-strong dark:hover:opacity-90"
                    >
                        <Plus className="mr-2 size-4" />
                        Add Category
                    </Button>
                </div>

                {/* KPI Stats */}
                <CategoryStats categories={categories} />

                {/* Filters */}
                <CategoryFilters
                    search={search}
                    onSearchChange={setSearch}
                    usageFilter={usageFilter}
                    onUsageFilterChange={setUsageFilter}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                />

                {/* Table */}
                <CategoryTable
                    categories={filteredCategories}
                    totalCategories={categories.length}
                    hasActiveFilter={hasActiveFilter}
                    onResetFilters={handleResetFilters}
                    onEdit={openEdit}
                    onDelete={handleDeleteRequest}
                    onAddClick={openCreate}
                />
            </div>

            {/* Lazy Modals */}
            {showForm && (
                <Suspense fallback={null}>
                    <CategoryFormModal category={editing} onClose={closeForm} />
                </Suspense>
            )}

            {deleting && (
                <Suspense fallback={null}>
                    <DeleteCategoryDialog
                        category={deleting}
                        onClose={closeDelete}
                    />
                </Suspense>
            )}
        </>
    );
}

CategoryIndex.layout = {
    breadcrumbs: [{ title: "Categories", href: "/categories" }],
};
