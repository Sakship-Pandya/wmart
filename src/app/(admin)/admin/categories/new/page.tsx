import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { requireAdmin } from "@/lib/auth";
import { CatalogueItemForm } from "@/components/admin/catalogue/catalogue-item-form";

export const metadata = { title: "Add category | WMart Admin" };

export default function NewCategoryPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <BackLink href="/admin/catalogue?tab=categories">Categories</BackLink>
        <h1 className="text-3xl font-bold tracking-tight">Add category</h1>
      </div>
      <Suspense>
        <AdminOnly>
          <CatalogueItemForm kind="category" />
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
