import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogueItemForm } from "@/components/admin/catalogue/catalogue-item-form";
import { getAdminBrand } from "@/server/queries/admin/brands";

export const metadata = { title: "Edit brand | WMart Admin" };

export default function EditBrandPage({ params }: PageProps<"/admin/brands/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[500px] max-w-3xl rounded-lg" />}>
      <EditBrandContent params={params} />
    </Suspense>
  );
}

async function EditBrandContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const brand = await getAdminBrand(id);
  if (!brand) notFound();
  const count = brand._count.products;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <BackLink href="/admin/catalogue?tab=brands">Brands</BackLink>
        <h1 className="text-3xl font-bold tracking-tight">{brand.name}</h1>
        <p className="text-sm text-muted-foreground">
          {count} {count === 1 ? "product" : "products"} ·{" "}
          <Link href={`/brand/${brand.slug}`} target="_blank" className="text-brand">
            View in store
          </Link>
        </p>
      </div>
      <CatalogueItemForm kind="brand" initial={brand} />
    </div>
  );
}
