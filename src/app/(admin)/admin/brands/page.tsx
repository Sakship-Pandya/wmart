import { redirect } from "next/navigation";

// Brands now live on the combined Categories & brands page.
export default function AdminBrandsPage() {
  redirect("/admin/catalogue?tab=brands");
}
