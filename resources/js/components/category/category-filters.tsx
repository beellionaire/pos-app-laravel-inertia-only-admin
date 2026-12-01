import { memo } from "react";
import { ArrowUpDown, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { CategorySortOption, CategoryUsageFilter } from "./types";

interface Props {
    search: string;
    onSearchChange: (value: string) => void;
    usageFilter: CategoryUsageFilter;
    onUsageFilterChange: (value: CategoryUsageFilter) => void;
    sortBy: CategorySortOption;
    onSortChange: (value: CategorySortOption) => void;
}

export const CategoryFilters = memo(function CategoryFilters({
    search,
    onSearchChange,
    usageFilter,
    onUsageFilterChange,
    sortBy,
    onSortChange,
}: Props) {
    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-xs xl:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Search categories..."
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

            {/* Filter Tabs & Sort */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
                {/* Usage Segmented Tabs */}
                <div
                    role="group"
                    aria-label="Filter by category usage"
                    className="grid h-9 w-full grid-cols-3 items-center rounded-[8px] border border-border bg-card p-1 sm:inline-flex sm:w-auto sm:shrink-0"
                >
                    {(
                        [
                            { id: "all", label: "All" },
                            { id: "in_use", label: "In Use" },
                            { id: "empty", label: "Empty" },
                        ] as const
                    ).map((tab) => {
                        const active = usageFilter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => onUsageFilterChange(tab.id)}
                                className={`h-7 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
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
                    onValueChange={(v) => onSortChange(v as CategorySortOption)}
                >
                    <SelectTrigger className="h-9 w-full rounded-[8px] border-border bg-card text-xs font-medium sm:w-[180px] sm:shrink-0">
                        <div className="flex items-center gap-1.5 truncate">
                            <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" />
                            <SelectValue placeholder="Sort by" />
                        </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-[8px]">
                        <SelectItem value="name_asc">Name (A – Z)</SelectItem>
                        <SelectItem value="name_desc">Name (Z – A)</SelectItem>
                        <SelectItem value="products_desc">
                            Most Products
                        </SelectItem>
                        <SelectItem value="products_asc">
                            Fewest Products
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
});
