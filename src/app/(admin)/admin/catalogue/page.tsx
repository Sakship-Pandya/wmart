import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogueSwitch } from "@/components/admin/catalogue/catalogue-switch";
import { CategoryList } from "@/components/admin/categories/category-list";
import { BrandList } from "@/components/admin/brands/brand-list";
import { getAdminCategories } from "@/server/queries/admin/categories";
import { getAdminBrands } from "@/server/queries/admin/brands";

export const metadata = { title: "Categories & brands | WMart Admin" };

// Categories and brands on one page, with a switch between the two tables.
// ?tab=brands opens on Brands (used by the back links on the add / edit pages).
export default function CataloguePage({ searchParams }: PageProps<"/admin/catalogue">) {
  return (
    <Suspense fallback={<CatalogueSkeleton />}>
      <CatalogueContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CatalogueContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ tab }, categories, brands] = await Promise.all([searchParams, getAdminCategories(), getAdminBrands()]);
  return (
    <CatalogueSwitch
      initialTab={tab === "brands" ? "brands" : "categories"}
      counts={{ categories: categories.length, brands: brands.length }}
      categories={<CategoryList initialCategories={categories} />}
      brands={<BrandList initialBrands={brands} />}
    />
  );
}

function CatalogueSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Categories &amp; brands</h1>
        <Skeleton className="h-14 w-96 rounded-full" />
      </div>
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  );
}
