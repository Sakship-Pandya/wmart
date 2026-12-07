import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function getAdminCategories(query?: string) {
  await requireAdmin();

  const trimmed = query?.trim();

  return db.category.findMany({
    where: trimmed
      ? {
          OR: [
            { name: { contains: trimmed, mode: "insensitive" } },
            { slug: { contains: trimmed, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: [{ position: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}


/** One category for its Edit page, with how many products use it. */
export async function getAdminCategory(id: string) {
  await requireAdmin();
  return db.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
}
