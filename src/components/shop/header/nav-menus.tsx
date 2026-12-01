"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavCategory } from "@/server/queries/products";

type Brand = { name: string; slug: string; count: number };

/** Small pill above a menu item, like the theme's "Offer" / "New" tags. */
function Tag({ children, tone }: { children: React.ReactNode; tone: "sale" | "new" }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 rounded px-1.5 py-px text-[9px] font-bold uppercase leading-tight tracking-wide whitespace-nowrap",
        tone === "sale" ? "bg-sale text-background" : "bg-heading text-background",
      )}
    >
      {children}
    </span>
  );
}

const itemClass =
  "relative inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold text-heading transition hover:bg-muted hover:text-brand focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none";

/**
 * Desktop menu row under the search: Deals, one drop-down per main category (its brands),
 * Brands, New arrivals. Drop-downs open on hover or click; Escape or clicking elsewhere closes them.
 */
export function NavMenus({ categories, brands }: { categories: NavCategory[]; brands: Brand[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Hover opens after a short pause (so passing over the row doesn't flash menus) and closes a bit
  // after leaving (so moving down into the panel doesn't close it).
  const hover = (id: string | null, delay: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(id), delay);
  };
  const close = () => setOpen(null);

  const dropdown = (id: string, label: string, panel: React.ReactNode, wide = false) => {
    const isOpen = open === id;
    return (
      <li key={id} className="relative" onPointerEnter={(e) => e.pointerType === "mouse" && hover(id, 120)} onPointerLeave={(e) => e.pointerType === "mouse" && hover(null, 200)}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`nav-${id}`}
          onClick={() => setOpen(isOpen ? null : id)}
          className={cn(itemClass, isOpen && "bg-muted text-brand")}
        >
          {label}
          <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden />
        </button>
        {isOpen && (
          <div
            id={`nav-${id}`}
            className={cn(
              "absolute top-full left-0 z-50 pt-2 animate-in fade-in slide-in-from-top-1 duration-150 motion-reduce:animate-none",
              wide ? "w-[min(560px,90vw)]" : "w-72",
            )}
          >
            <div className="rounded-2xl border bg-popover p-4 shadow-xl">{panel}</div>
          </div>
        )}
      </li>
    );
  };

  const linkRow = "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium text-heading transition hover:bg-muted hover:text-brand";

  return (
    <div ref={ref}>
      <ul className="flex items-center gap-0.5">
        <li>
          <Link href="/shop?sort=discount" className={itemClass}>
            <Tag tone="sale">Sale</Tag>
            Today&apos;s deals
          </Link>
        </li>

        {categories.map((c) =>
          dropdown(
            c.slug,
            c.name,
            <div className="space-y-3">
              <Link href={`/c/${c.slug}`} onClick={close} className="flex items-center justify-between rounded-xl bg-muted px-3 py-2.5 text-sm font-bold text-heading transition hover:text-brand">
                All {c.name}
                <span className="text-xs font-medium text-muted-foreground">{c.count}</span>
              </Link>
              <div>
                <p className="mb-1 px-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">By brand</p>
                <ul className="grid grid-cols-2 gap-0.5">
                  {c.brands.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/c/${c.slug}?brand=${b.slug}`} onClick={close} className={linkRow}>
                        {b.name}
                        <span className="text-xs text-muted-foreground">{b.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={`/c/${c.slug}?sort=discount`} onClick={close} className="flex items-center gap-1 px-2.5 text-sm font-semibold text-sale hover:underline">
                Biggest discounts <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>,
          ),
        )}

        {brands.length > 0 &&
          dropdown(
            "brands",
            "Brands",
            <ul className="grid grid-cols-3 gap-0.5">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/brand/${b.slug}`} onClick={close} className={linkRow}>
                    {b.name}
                    <span className="text-xs text-muted-foreground">{b.count}</span>
                  </Link>
                </li>
              ))}
            </ul>,
            true,
          )}

        <li>
          <Link href="/shop?sort=latest" className={itemClass}>
            <Tag tone="new">New</Tag>
            New arrivals
          </Link>
        </li>
      </ul>
    </div>
  );
}
