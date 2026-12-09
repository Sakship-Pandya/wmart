import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { NoProducts } from "./no-products";
import { ProductCard } from "./product-card";
import type { CardActionProduct } from "./product-card-actions";

/**
 * Columns follow the space the grid actually gets (a container query), not the screen:
 * the shop pages lose width to the filter sidebar, the home page and related products don't.
 * 2 on phones → 3 → 4 → 5 on desktop, with or without the filter sidebar
 * (so 10 home products = 2 rows and 30 per shop page = 6 rows).
 */
const GRID = "grid grid-cols-2 gap-3 sm:gap-4 @xl:grid-cols-3 @2xl:grid-cols-4 @4xl:grid-cols-5";

export function ProductGrid({
  products,
  empty = <NoProducts />,
}: {
  products: (CardActionProduct & { category?: { name: string }; description?: string | null })[];
  /** What to show when there are no products (defaults to the "No products to show yet" box). */
  empty?: ReactNode;
}) {
  if (products.length === 0) return <>{empty}</>;
  return (
    <div className="@container">
      <ul className={GRID}>
        {products.map((p, i) => (
          <li key={p.id}>
            <ProductCard product={p} eager={i < 2} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="@container">
      <div className={GRID}>
        {Array.from({ length: count }, (_, i) => (
          <Skeleton key={i} className="aspect-[3/5] w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
