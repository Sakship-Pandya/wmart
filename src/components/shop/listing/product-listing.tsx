import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/shop/breadcrumbs";
import { ProductGrid, ProductGridSkeleton } from "@/components/shop/product-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { getListing, parseListingParams, SORTS, type ListingParams } from "@/server/queries/listing";
import type { Query } from "@/lib/listing-url";
import { ListingFilters } from "./listing-filters";
import { ListingToolbar } from "./listing-toolbar";
import { Pagination } from "./pagination";

/**
 * Shop-style product list: breadcrumbs, title, filter sidebar, sort toolbar,
 * product list and numbered pages (12 per page). Used by /shop, /c/[slug], /brand/[slug] and /search.
 */
export async function ProductListing({
  pathname,
  scope,
  query,
  title,
  crumbs,
  empty,
}: {
  pathname: string;
  scope: ListingParams["scope"];
  query: Query;
  title: ReactNode;
  crumbs: Crumb[];
  empty: ReactNode;
}) {
  const params = parseListingParams(query, scope);
  const result = await getListing(params);
  // Keep only the keys the listing understands in links (drops anything unexpected from the URL).
  const keep: Query = Object.fromEntries(
    Object.entries(query).filter(([k]) => ["q", "category", "brand", "min", "max", "in_stock", "sort", "page"].includes(k)),
  );
  const from = result.total === 0 ? 0 : (result.page - 1) * result.perPage + 1;
  const to = Math.min(result.page * result.perPage, result.total);
  const filters = { categories: result.facets.categories, brands: result.facets.brands, priceBounds: result.priceBounds };
  const filtered = Boolean(params.categories.length || params.brands.length || params.min !== undefined || params.max !== undefined || params.inStock);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-4xl font-bold">{title}</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          {/* Stays in view while the products scroll, and scrolls on its own when the filters are
              taller than the screen (overscroll-contain: reaching its end doesn't scroll the page).
              The scroll box also clips sideways, so -ml-2/pl-2 and py-1 give checkboxes, focus rings and
              the price slider's handles room without moving the filters out of line with the page. */}
          <div className="sticky transition-[top] duration-300 ease-out motion-reduce:transition-none top-[calc(var(--header-h,0px)+1rem)] -ml-2 max-h-[calc(100dvh-var(--header-h,0px)-2rem)] overflow-y-auto overscroll-contain py-1 pr-3 pl-2 [scrollbar-gutter:stable] [scrollbar-width:thin]">
            <ListingFilters pathname={pathname} query={keep} {...filters} />
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          <ListingToolbar
            pathname={pathname}
            query={keep}
            sorts={SORTS}
            sort={params.sort}
            total={result.total}
            from={from}
            to={to}
            filters={filters}
          />
          <ProductGrid
            products={result.items}
            empty={
              filtered ? (
                <div className="rounded-2xl bg-muted px-6 py-12 text-center">
                  <p className="font-semibold text-heading">No products match these filters.</p>
                  <p className="mt-1 text-sm text-muted-foreground">Try removing a filter or widening the price range.</p>
                </div>
              ) : (
                empty
              )
            }
          />
          <Pagination pathname={pathname} query={keep} page={result.page} pageCount={result.pageCount} />
        </div>
      </div>
    </div>
  );
}

export function ProductListingSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-16 w-72" />
      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <Skeleton className="hidden h-96 rounded-2xl lg:block" />
        <div className="space-y-6">
          <Skeleton className="h-10 rounded-full" />
          <ProductGridSkeleton count={12} />
        </div>
      </div>
    </div>
  );
}
