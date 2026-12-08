"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { cleanCatalogueItem, type CatalogueFieldErrors, type CatalogueItemInput } from "@/lib/validations/catalogue";

export type SaveResult = { ok: true; id: string; name: string } | { ok: false; message?: string; errors?: CatalogueFieldErrors };

function refresh(slug?: string) {
  revalidatePath("/admin/catalogue");
  revalidatePath("/admin/products");
  revalidatePath("/admin/products/new");
  if (slug) revalidatePath(`/brand/${slug}`);
  revalidatePath("/(shop)", "layout");
}

/** Add a brand (id undefined) or update one, from the Add / Edit Brand page. */
export async function saveBrand(id: string | undefined, input: CatalogueItemInput): Promise<SaveResult> {
  await requireAdmin();

  const checked = cleanCatalogueItem(input, "brand");
  if (!checked.ok) return { ok: false, errors: checked.errors };
  const { name, slug, seoTitle, seoDescription } = checked.data;

  const clash = await db.brand.findFirst({
    where: { ...(id ? { NOT: { id } } : {}), OR: [{ name: { equals: name, mode: "insensitive" } }, { slug }] },
    select: { name: true, slug: true },
  });
  if (clash) {
    return clash.slug === slug
      ? { ok: false, errors: { slug: `The brand "${clash.name}" already uses this web address.` } }
      : { ok: false, errors: { name: `A brand named "${clash.name}" already exists.` } };
  }

  const data = { name, slug, seoTitle, seoDescription };
  const brand = id ? await db.brand.update({ where: { id }, data }) : await db.brand.create({ data });

  refresh(slug);
  return { ok: true, id: brand.id, name: brand.name };
}

export async function deleteBrand(id: string) {
  await requireAdmin();

  const brand = await db.brand.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) throw new Error("Brand not found");
  if (brand._count.products > 0) {
    throw new Error(
      `Cannot delete "${brand.name}" because it has ${brand._count.products} products assigned to it. Please reassign or delete those products first.`,
    );
  }

  await db.brand.delete({ where: { id } });
  refresh();
  return { success: true };
}
