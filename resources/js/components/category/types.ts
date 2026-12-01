import { Category } from "@/types";

export type CategoryWithCount = Category & {
    products_count: number;
};

export type CategoryUsageFilter = "all" | "in_use" | "empty";
export type CategorySortOption =
    | "name_asc"
    | "name_desc"
    | "products_desc"
    | "products_asc";
