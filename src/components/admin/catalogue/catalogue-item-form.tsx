"use client";

import { useState, useTransition } from "react";
import { ThemedSelect } from "@/components/ui/themed-select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateSlug } from "@/lib/validations/product";
import {
  GST_RATES,
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  type CatalogueFieldErrors,
  type CatalogueItemInput,
} from "@/lib/validations/catalogue";
import { saveBrand } from "@/server/actions/admin/brands";
import { saveCategory } from "@/server/actions/admin/categories";
import { cn } from "@/lib/utils";

export interface CatalogueItemInitial {
  id: string;
  name: string;
  slug: string;
  seoTitle: string | null;
  seoDescription: string | null;
  hsnCode?: string | null;
  gstRate?: number | null;
  position?: number;
  productCount?: number;
}

const fieldClass =
  "h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Full-page Add / Edit form for a brand or a category:
 * basics (name, web address), store settings (categories only: menu order, default HSN and GST)
 * and how the page appears on Google.
 */
export function CatalogueItemForm({ kind, initial }: { kind: "brand" | "category"; initial?: CatalogueItemInitial }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<CatalogueFieldErrors>({});

  const [name, setName] = useState(initial?.name ?? "");
  // The web address follows the name until it is edited by hand (new items only).
  const [slugEdited, setSlugEdited] = useState(Boolean(initial));
  const [slugInput, setSlugInput] = useState(initial?.slug ?? "");
  const slug = slugEdited ? slugInput : generateSlug(name || "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [hsnCode, setHsnCode] = useState(initial?.hsnCode ?? "");
  const [gstRate, setGstRate] = useState(initial?.gstRate != null ? String(initial.gstRate) : "");
  const [position, setPosition] = useState(String(initial?.position ?? 0));

  const noun = kind === "brand" ? "brand" : "category";
  const path = kind === "brand" ? "brand" : "c";
  const listHref = `/admin/catalogue?tab=${kind === "brand" ? "brands" : "categories"}`;
  const shownSlug = name || slugEdited ? slug : "";
  const googleTitle = seoTitle.trim() || `${name.trim() || (kind === "brand" ? "Brand" : "Category")} | WMart`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input: CatalogueItemInput = { name, slug, seoTitle, seoDescription, hsnCode, gstRate, position };
    startTransition(async () => {
      try {
        const res = kind === "brand" ? await saveBrand(initial?.id, input) : await saveCategory(initial?.id, input);
        if (!res.ok) {
          setErrors(res.errors ?? {});
          toast.error(res.message ?? "Please fix the highlighted fields.");
          return;
        }
        toast.success(initial ? `Saved "${res.name}"` : `Added ${noun} "${res.name}"`);
        router.push(listHref);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : `Could not save the ${noun}.`);
      }
    });
  }

  const err = (k: keyof CatalogueFieldErrors) =>
    errors[k] ? <p className="text-xs text-destructive">{errors[k]}</p> : null;

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {/* Wide screens: basics and store settings on the left, search-engine fields on the right. */}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Section title="Basics">
            <div className="space-y-1.5">
              <Label htmlFor="name">{kind === "brand" ? "Brand name" : "Category name"} *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                maxLength={80}
                autoFocus={!initial}
                required
              />
              {err("name")}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slug">Web address</Label>
              <div className={cn("flex items-center overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring", errors.slug && "border-destructive")}>
                <span className="shrink-0 border-r bg-muted px-2.5 py-2 text-xs text-muted-foreground">/{path}/</span>
                <input
                  id="slug"
                  value={shownSlug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlugInput(e.target.value);
                  }}
                  aria-invalid={!!errors.slug}
                  className="h-9 min-w-0 flex-1 bg-transparent px-2.5 font-mono text-sm outline-none"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Made from the name; change it only if you need a different link.
                {initial && " Changing it breaks links people have already shared."}
              </p>
              {err("slug")}
            </div>
          </Section>

          {kind === "category" && (
            <Section title="Store settings">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="position">Menu order</Label>
                  <input id="position" type="number" min={0} max={999} step={1} value={position} onChange={(e) => setPosition(e.target.value)} className={fieldClass} />
                  <p className="text-xs text-muted-foreground">Lower numbers show first in the store menu.</p>
                  {err("position")}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="hsn">Default HSN code</Label>
                  <input id="hsn" inputMode="numeric" value={hsnCode} onChange={(e) => setHsnCode(e.target.value.replace(/\D/g, ""))} maxLength={8} className={cn(fieldClass, "font-mono")} />
                  <p className="text-xs text-muted-foreground">Filled in on new products in this category.</p>
                  {err("hsnCode")}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gst">Default GST rate</Label>
                  <ThemedSelect
                    id="gst"
                    value={gstRate}
                    onValueChange={setGstRate}
                    options={[{ value: "", label: "No default" }, ...GST_RATES.map((r) => ({ value: String(r), label: `${r}%` }))]}
                  />
                  <p className="text-xs text-muted-foreground">Filled in on new products in this category.</p>
                  {err("gstRate")}
                </div>
              </div>
            </Section>
          )}
        </div>

        <Section title="Search engines" description="How this page appears on Google. Leave empty to use the name.">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="seo-title">Page title</Label>
              <Counter value={seoTitle} max={SEO_TITLE_MAX} />
            </div>
            <Input id="seo-title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} aria-invalid={!!errors.seoTitle} />
            {err("seoTitle")}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="seo-description">Meta description</Label>
              <Counter value={seoDescription} max={SEO_DESCRIPTION_MAX} />
            </div>
            <textarea
              id="seo-description"
              rows={3}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              aria-invalid={!!errors.seoDescription}
              className="w-full rounded-md border border-input bg-background px-2.5 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            />
            {err("seoDescription")}
          </div>

          {/* Google-style preview */}
          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preview</p>
            <p className="truncate text-xs text-muted-foreground">
              wmart.co.in › {path} › {shownSlug || "…"}
            </p>
            <p className="truncate text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{googleTitle}</p>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {seoDescription.trim() || "Google will pick text from the page when this is empty."}
            </p>
          </div>
        </Section>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-1.5 size-4 animate-spin" />}
          {initial ? "Save changes" : `Add ${noun}`}
        </Button>
        <Link href={listHref} className="text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </Link>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border bg-background p-5">
      <div>
        <h2 className="text-lg font-semibold text-heading">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Counter({ value, max }: { value: string; max: number }) {
  const n = value.trim().length;
  return <span className={cn("text-xs tabular-nums", n > max ? "font-medium text-destructive" : "text-muted-foreground")}>{n}/{max}</span>;
}
