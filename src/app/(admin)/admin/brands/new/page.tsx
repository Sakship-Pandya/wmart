import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { requireAdmin } from "@/lib/auth";
import { CatalogueItemForm } from "@/components/admin/catalogue/catalogue-item-form";

export const metadata = { title: "Add brand | WMart Admin" };

export default function NewBrandPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <BackLink href="/admin/catalogue?tab=brands">Brands</BackLink>
        <h1 className="text-3xl font-bold tracking-tight">Add brand</h1>
      </div>
      <Suspense>
        <AdminOnly>
          <CatalogueItemForm kind="brand" />
        </AdminOnly>
      </Suspense>
    </div>
  );
}

// Signed-out visitors are sent to the admin login instead of seeing the form.
async function AdminOnly({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
