import { redirect } from "next/navigation";

// Categories now live on the combined Categories & brands page.
export default function AdminCategoriesPage() {
  redirect("/admin/catalogue?tab=categories");
}
