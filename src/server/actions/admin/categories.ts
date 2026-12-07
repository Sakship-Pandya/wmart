"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { cleanCatalogueItem, type CatalogueItemInput } from "@/lib/validations/catalogue";
import type { SaveResult } from "./brands";

function refresh(slug?: string) {
  revalidatePath("/admin/catalogue");
  revalidatePath("/admin/products");
  revalidatePath("/admin/products/new");
  if (slug) revalidatePath(`/c/${slug}`);
  revalidatePath("/(shop)", "layout");
}

/** Add a category (id undefined) or update one, from the Add / Edit Category page. */
export async function saveCategory(id: string | undefined, input: CatalogueItemInput): Promise<SaveResult> {
  await requireAdmin();

  const checked = cleanCatalogueItem(input, "category");
  if (!checked.ok) return { ok: false, errors: checked.errors };
  const data = checked.data;

  const clash = await db.category.findFirst({
    where: { ...(id ? { NOT: { id } } : {}), slug: data.slug },
    select: { name: true },
  });
  if (clash) return { ok: false, errors: { slug: `The category "${clash.name}" already uses this web address.` } };

  const category = id ? await db.category.update({ where: { id }, data }) : await db.category.create({ data });

  refresh(data.slug);
  return { ok: true, id: category.id, name: category.name };
}

export async function deleteCategory(id: string) {
  await requireAdmin();

  const category = await db.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) throw new Error("Category not found");
  if (category._count.products > 0) {
    throw new Error(
      `Cannot delete "${category.name}" because it has ${category._count.products} products assigned to it. Please reassign or delete those products first.`,
    );
  }

  await db.category.delete({ where: { id } });
  refresh();
  return { success: true };
}
