"use client";

import { useTransition } from "react";
import { ThemedSelect } from "@/components/ui/themed-select";
import { searchFieldBox, searchFieldButton, searchFieldIcon, searchFieldInput } from "@/components/admin/shared/search-field";
import { cn } from "@/lib/utils";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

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


  return (
    <div className="space-y-3 rounded-lg border bg-card p-4 shadow-xs">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className={cn(searchFieldBox, "flex-1")}>
          <Search className={searchFieldIcon} aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={currentQ}
            placeholder="Search by title, part number (e.g. HS04), or laptop model..."
            aria-label="Search products"
            className={searchFieldInput}
          />
          <Button
            type="submit"
            size="sm"
            variant="ghost"
            disabled={isPending}
            className={searchFieldButton}
          >
            Search
          </Button>
        </form>

      </div>

      {/* Filter Dropdowns */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mr-1">
          <Filter className="size-3.5" />
          <span>Filters:</span>
        </div>

        {/* Category Filter */}
        <ThemedSelect
          size="sm"
          aria-label="Category"
          value={currentCategory}
          onValueChange={(v) => updateFilter({ category: v })}
          disabled={isPending}
          options={[{ value: "", label: "All Categories" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]}
        />

        {/* Brand Filter */}
        <ThemedSelect
          size="sm"
          aria-label="Brand"
          value={currentBrand}
          onValueChange={(v) => updateFilter({ brand: v })}
          disabled={isPending}
          options={[{ value: "", label: "All Brands" }, ...brands.map((b) => ({ value: b.slug, label: b.name }))]}
        />

        {/* Stock / Status Filter */}
        <ThemedSelect
          size="sm"
          aria-label="Status"
          value={currentStatus}
          onValueChange={(v) => updateFilter({ status: v })}
          disabled={isPending}
          options={[
            { value: "all", label: "All Statuses" },
            { value: "active", label: "Active Only" },
            { value: "inactive", label: "Inactive / Draft" },
            { value: "in-stock", label: "In Stock" },
            { value: "out-of-stock", label: "Out of Stock" },
            { value: "low-stock", label: "Low Stock" },
            { value: "needs-restock", label: "Needs Restock (low + out)" },
          ]}
        />

        {/* Sort Filter */}
        <div className="ml-auto flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground hidden sm:inline">Sort by:</span>
          <ThemedSelect
            size="sm"
            aria-label="Sort by"
            value={currentSort}
            onValueChange={(v) => updateFilter({ sort: v })}
            disabled={isPending}
            options={[
              { value: "newest", label: "Newest Added" },
              { value: "oldest", label: "Oldest Added" },
              { value: "price-asc", label: "Price: Low to High" },
              { value: "price-desc", label: "Price: High to Low" },
              { value: "stock-desc", label: "Stock: High to Low" },
              { value: "stock-asc", label: "Stock: Low to High" },
              { value: "title-asc", label: "Title: A to Z" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

