import { generateSlug } from "./product";

/** GST slabs a category can default to (same as products). */
export const GST_RATES = [0, 5, 12, 18, 28] as const;

export const SEO_TITLE_MAX = 70;
export const SEO_DESCRIPTION_MAX = 160;

/** What the Add / Edit Brand and Category pages send. Categories also send the last three. */
export interface CatalogueItemInput {
  name: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  hsnCode?: string;
  gstRate?: string; // "" = no default
  position?: string;
}

export type CatalogueFieldErrors = Partial<Record<keyof CatalogueItemInput, string>>;

export interface CleanCatalogueItem {
  name: string;
  slug: string;
  seoTitle: string | null;
  seoDescription: string | null;
  hsnCode: string | null;
  gstRate: number | null;
  position: number;
}

/** Checks the form and returns tidy values, or a message per field that needs fixing. */
export function cleanCatalogueItem(
  input: CatalogueItemInput,
  kind: "brand" | "category",
): { ok: true; data: CleanCatalogueItem } | { ok: false; errors: CatalogueFieldErrors } {
  const errors: CatalogueFieldErrors = {};
  const name = input.name.trim();
  const slug = generateSlug(input.slug.trim() || name);
  const seoTitle = input.seoTitle.trim();
  const seoDescription = input.seoDescription.trim();

  if (name.length < 2) errors.name = "Enter at least 2 characters.";
  if (name.length > 80) errors.name = "Keep the name under 80 characters.";
  if (!slug || slug === "product") errors.slug = "Use letters or numbers for the web address.";
  if (seoTitle.length > SEO_TITLE_MAX) errors.seoTitle = `Keep it to ${SEO_TITLE_MAX} characters so Google shows it in full.`;
  if (seoDescription.length > SEO_DESCRIPTION_MAX)
    errors.seoDescription = `Keep it to ${SEO_DESCRIPTION_MAX} characters so Google shows it in full.`;

  let hsnCode: string | null = null;
  let gstRate: number | null = null;
  let position = 0;
  if (kind === "category") {
    hsnCode = input.hsnCode?.trim() || null;
    if (hsnCode && !/^\d{4,8}$/.test(hsnCode)) errors.hsnCode = "An HSN code is 4 to 8 digits.";

    const rate = input.gstRate?.trim() ?? "";
    if (rate !== "") {
      gstRate = Number(rate);
      if (!(GST_RATES as readonly number[]).includes(gstRate)) errors.gstRate = "Choose one of the GST slabs.";
    }

    const pos = input.position?.trim() ?? "";
    position = pos === "" ? 0 : Number(pos);
    if (!Number.isInteger(position) || position < 0 || position > 999) errors.position = "Use a whole number from 0 to 999.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: { name, slug, seoTitle: seoTitle || null, seoDescription: seoDescription || null, hsnCode, gstRate, position },
  };
}
