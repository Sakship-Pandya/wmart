"use client";

import { useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AdminSelect } from "@/components/admin/shared/admin-select";

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active Only" },
  { value: "inactive", label: "Inactive / Draft" },
  { value: "in-stock", label: "In Stock" },
  { value: "out-of-stock", label: "Out of Stock" },
  { value: "low-stock", label: "Low Stock" },
  { value: "needs-restock", label: "Needs Restock (low + out)" },
];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest Added" },
  { value: "oldest", label: "Oldest Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "stock-desc", label: "Stock: High to Low" },
  { value: "stock-asc", label: "Stock: Low to High" },
  { value: "title-asc", label: "Title: A to Z" },
];

interface FilterOption {
  id: string;
  name: string;
  slug: string;
}

interface ProductFiltersProps {
  brands: FilterOption[];
  categories: FilterOption[];
}

export function ProductFilters({ brands, categories }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQ = searchParams.get("q") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentStatus = searchParams.get("status") ?? "all";
  const currentSort = searchParams.get("sort") ?? "newest";

  const hasFilters = Boolean(
    currentQ ||
    currentBrand ||
    currentCategory ||
    (currentStatus && currentStatus !== "all") ||
    (currentSort && currentSort !== "newest")
  );

  function updateFilter(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    // Reset page whenever search or filter criteria change
    if (!updates.page) {
      params.delete("page");
    }

    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all" || (key === "sort" && value === "newest")) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = (formData.get("q") as string) || "";
    updateFilter({ q });
  }

  function handleClearAll() {
    startTransition(() => {
      router.push(pathname);
    });
  }

  return (
    <div className="space-y-3 rounded-lg border bg-card p-4 shadow-xs">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={currentQ}
            placeholder="Search by title, part number (e.g. HS04), or laptop model..."
            className="pl-9 pr-16"
          />
          <Button
            type="submit"
            size="sm"
            variant="ghost"
            disabled={isPending}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2.5 text-xs"
          >
            Search
          </Button>
        </form>

        {/* Clear Filters Button */}
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            disabled={isPending}
            className="h-9 gap-1 text-muted-foreground hover:text-foreground self-start md:self-auto"
          >
            <X className="size-4" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Filter Dropdowns */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mr-1">
          <Filter className="size-3.5" />
          <span>Filters:</span>
        </div>

        {/* Category Filter */}
        <AdminSelect
          aria-label="Category"
          size="sm"
          className="w-auto min-w-36"
          value={currentCategory}
          onValueChange={(v) => updateFilter({ category: v })}
          disabled={isPending}
          options={[{ value: "", label: "All Categories" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]}
        />

        {/* Brand Filter */}
        <AdminSelect
          aria-label="Brand"
          size="sm"
          className="w-auto min-w-32"
          value={currentBrand}
          onValueChange={(v) => updateFilter({ brand: v })}
          disabled={isPending}
          options={[{ value: "", label: "All Brands" }, ...brands.map((b) => ({ value: b.slug, label: b.name }))]}
        />

        {/* Stock / Status Filter */}
        <AdminSelect
          aria-label="Status"
          size="sm"
          className="w-auto min-w-36"
          value={currentStatus}
          onValueChange={(v) => updateFilter({ status: v })}
          disabled={isPending}
          options={STATUS_OPTIONS}
        />

        {/* Sort Filter */}
        <div className="ml-auto flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground hidden sm:inline">Sort by:</span>
          <AdminSelect
            aria-label="Sort by"
            size="sm"
            className="w-auto min-w-40"
            value={currentSort}
            onValueChange={(v) => updateFilter({ sort: v })}
            disabled={isPending}
            options={SORT_OPTIONS}
          />
        </div>
      </div>
    </div>
  );
}

