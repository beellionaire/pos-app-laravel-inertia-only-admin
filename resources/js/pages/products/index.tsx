import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { Head } from "@inertiajs/react";
import { Plus } from "lucide-react";

import { Category, Product } from "@/types";
import { Button } from "@/components/ui/button";
import {
    ProductFilters,
    SortOption,
    StatusFilter,
} from "@/components/product/product-filters";
import { ProductTable } from "@/components/product/product-table";
import { ProductStats } from "@/components/product/product-stats";

const ProductFormModal = lazy(
    () => import("@/components/product/product-form-modal"),
);
const DeleteProductDialog = lazy(
    () => import("@/components/product/delete-product-dialog"),
);

interface Props {
    products: Product[];
    categories: Category[];
}

export default function ProductIndex({
    products = [],
    categories = [],
}: Props) {
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [deleting, setDeleting] = useState<Product | null>(null);

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [sortBy, setSortBy] = useState<SortOption>("newest");

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        const filtered = products.filter((product) => {
            const matchesSearch =
                !keyword ||
                product.name.toLowerCase().includes(keyword) ||
                (product.description ?? "").toLowerCase().includes(keyword);

            const matchesCategory =
                selectedCategory === "all" ||
                String(product.category_id) === selectedCategory;

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && Boolean(product.is_active)) ||
                (statusFilter === "inactive" && !product.is_active);

            return matchesSearch && matchesCategory && matchesStatus;
        });

        if (sortBy === "newest") return filtered;

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case "name_asc":
                    return a.name.localeCompare(b.name);
                case "price_asc":
                    return Number(a.price) - Number(b.price);
                case "price_desc":
                    return Number(b.price) - Number(a.price);
                case "stock_asc":
                    return Number(a.stock) - Number(b.stock);
                default:
                    return 0;
            }
        });
    }, [products, search, selectedCategory, statusFilter, sortBy]);

    const hasActiveFilter =
        Boolean(search.trim()) ||
        selectedCategory !== "all" ||
        statusFilter !== "all";

    const handleResetFilters = useCallback(() => {
        setSearch("");
        setSelectedCategory("all");
        setStatusFilter("all");
    }, []);

    const handleOpenCreate = useCallback(() => {
        setEditing(null);
        setShowForm(true);
    }, []);

    const handleEdit = useCallback((product: Product) => {
        setEditing(product);
        setShowForm(true);
    }, []);

    const handleCloseForm = useCallback(() => {
        setShowForm(false);
        setEditing(null);
    }, []);

    const handleCloseDelete = useCallback(() => {
        setDeleting(null);
    }, []);

    return (
        <>
            <Head title="Products" />

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold text-foreground">
                            Products
                        </h1>
                        <p className="text-xs font-normal text-muted-foreground">
                            Manage catalog items, pricing, and POS availability.
                        </p>
                    </div>

                    <Button
                        onClick={handleOpenCreate}
                        className="min-h-9 rounded-[8px] bg-primary font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-strong dark:hover:opacity-90"
                    >
                        <Plus className="mr-2 size-4" />
                        Add Product
                    </Button>
                </div>

                {/* KPI Stats */}
                <ProductStats products={products} />

                {/* Search, Status, Sort & Category Filters */}
                <ProductFilters
                    search={search}
                    onSearchChange={setSearch}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    statusFilter={statusFilter}
                    onStatusChange={setStatusFilter}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    categories={categories}
                    totalCount={products.length}
                />

                {/* Products Table */}
                <ProductTable
                    products={filteredProducts}
                    totalProducts={products.length}
                    hasActiveFilter={hasActiveFilter}
                    onResetFilters={handleResetFilters}
                    onEdit={handleEdit}
                    onDelete={setDeleting}
                    onAddClick={handleOpenCreate}
                />
            </div>

            {/* Lazy Modals */}
            {showForm && (
                <Suspense fallback={null}>
                    <ProductFormModal
                        categories={categories}
                        product={editing}
                        onClose={handleCloseForm}
                    />
                </Suspense>
            )}

            {deleting && (
                <Suspense fallback={null}>
                    <DeleteProductDialog
                        product={deleting}
                        onClose={handleCloseDelete}
                    />
                </Suspense>
            )}
        </>
    );
}

ProductIndex.layout = {
    breadcrumbs: [{ title: "Products", href: "/products" }],
};
