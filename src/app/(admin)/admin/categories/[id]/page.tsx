import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogueItemForm } from "@/components/admin/catalogue/catalogue-item-form";
import { getAdminCategory } from "@/server/queries/admin/categories";

export const metadata = { title: "Edit category | WMart Admin" };

export default function EditCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[500px] max-w-3xl rounded-lg" />}>
      <EditCategoryContent params={params} />
    </Suspense>
  );
}

async function EditCategoryContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await getAdminCategory(id);
  if (!category) notFound();
  const count = category._count.products;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <BackLink href="/admin/catalogue?tab=categories">Categories</BackLink>
        <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
        <p className="text-sm text-muted-foreground">
          {count} {count === 1 ? "product" : "products"} ·{" "}
          <Link href={`/c/${category.slug}`} target="_blank" className="text-brand">
            View in store
          </Link>
        </p>
      </div>
      <CatalogueItemForm kind="category" initial={category} />
    </div>
  );
}
