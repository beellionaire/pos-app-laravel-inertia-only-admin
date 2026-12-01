import { memo } from "react";
import { ArrowUpDown, Search, X } from "lucide-react";
import { Category } from "@/types";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export type StatusFilter = "all" | "active" | "inactive";
export type SortOption =
    | "newest"
    | "name_asc"
    | "price_asc"
    | "price_desc"
    | "stock_asc";

interface Props {
    search: string;
    onSearchChange: (value: string) => void;
    selectedCategory: string;
    onCategoryChange: (categoryId: string) => void;
    statusFilter: StatusFilter;
    onStatusChange: (status: StatusFilter) => void;
    sortBy: SortOption;
    onSortChange: (sort: SortOption) => void;
    categories: Category[];
    totalCount: number;
}

export const ProductFilters = memo(function ProductFilters({
    search,
    onSearchChange,
    selectedCategory,
    onCategoryChange,
    statusFilter,
    onStatusChange,
    sortBy,
    onSortChange,
    categories,
    totalCount,
}: Props) {
    return (
        <div className="flex flex-col gap-3">
            {/* Top Row: Search + Status Segmented Control + Sort */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Search Input */}
                <div className="relative w-full lg:max-w-xs xl:max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search by name or description..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="h-9 w-full rounded-[8px] border-border bg-card pr-8 pl-9 text-sm"
                    />
                    {search && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => onSearchChange("")}
                            className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[4px] text-muted-foreground transition-colors duration-120 hover:bg-secondary hover:text-foreground"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>

                {/* Status Tabs & Sort */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
                    {/* Status Segmented Tabs */}
                    <div
                        role="group"
                        aria-label="Filter by product status"
                        className="grid h-9 w-full grid-cols-3 items-center rounded-[8px] border border-border bg-card p-1 sm:inline-flex sm:w-auto sm:shrink-0"
                    >
                        {(
                            [
                                { id: "all", label: "All Status" },
                                { id: "active", label: "Active" },
                                { id: "inactive", label: "Inactive" },
                            ] as const
                        ).map((tab) => {
                            const active = statusFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => onStatusChange(tab.id)}
                                    className={`h-7 rounded-[4px] px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                                        active
                                            ? "bg-primary font-semibold text-primary-foreground"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Sort Selector */}
                    <Select
                        value={sortBy}
                        onValueChange={(v) => onSortChange(v as SortOption)}
                    >
                        <SelectTrigger className="h-9 w-full rounded-[8px] border-border bg-card text-xs font-medium sm:w-[180px] sm:shrink-0">
                            <div className="flex items-center gap-1.5 truncate">
                                <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" />
                                <SelectValue placeholder="Sort by" />
                            </div>
                        </SelectTrigger>
                        <SelectContent className="rounded-[8px]">
                            <SelectItem value="newest">Newest First</SelectItem>
                            <SelectItem value="name_asc">
                                Name (A – Z)
                            </SelectItem>
                            <SelectItem value="price_asc">
                                Price: Low to High
                            </SelectItem>
                            <SelectItem value="price_desc">
                                Price: High to Low
                            </SelectItem>
                            <SelectItem value="stock_asc">
                                Stock: Lowest First
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Bottom Row: Category Pills (Horizontal Scroll on Mobile, Wrapped on Tablet/Desktop) */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                <button
                    type="button"
                    onClick={() => onCategoryChange("all")}
                    className={`min-h-8 shrink-0 rounded-[4px] px-3 py-1 text-xs font-semibold whitespace-nowrap tabular-nums transition-colors duration-150 ${
                        selectedCategory === "all"
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                >
                    All Categories ({totalCount})
                </button>

                {categories.map((cat) => {
                    const isActive = selectedCategory === String(cat.id);
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => onCategoryChange(String(cat.id))}
                            className={`min-h-8 shrink-0 rounded-[4px] px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                            }`}
                        >
                            {cat.name}
                        </button>
                    );
                })}
            </div>
        </div>
    );
});
