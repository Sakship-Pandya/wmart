"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shop/reveal";

/** One brand card. `content` (logo + name + count) is rendered on the server. */
export type ShopByItem = { slug: string; name: string; content: ReactNode };

/** Card grid (also used by the loading skeleton). */
export const TILE_GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5";
/** Cards shown before the panel is expanded (one row on desktop). */
export const FIRST_TILES = 5;

/**
 * Home page "Shop by brand" panel. Each card opens that brand's page (/brand/<slug>).
 * The first row is shown; the arrow slides the rest open when there are more brands.
 */
export function ShopByPanel({ brands }: { brands: ShopByItem[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const first = brands.slice(0, FIRST_TILES);
  const rest = brands.slice(FIRST_TILES);
  // The first row rises in one card after another (on load, or when scrolled to).
  const tiles = (list: ShopByItem[], entrance = false) => (
    <div className={TILE_GRID}>
      {list.map((item, i) =>
        entrance ? (
          <Reveal key={item.slug} entrance index={i} className="grid">
            <Tile item={item} />
          </Reveal>
        ) : (
          <Tile key={item.slug} item={item} />
        ),
      )}
    </div>
  );

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-3xl border bg-muted/40 p-4 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <h2 id={`${id}-title`} className="text-xl font-bold text-heading sm:text-2xl">
          Shop by brand
        </h2>
        {rest.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={id}
            aria-label={open ? "Show fewer brands" : "Show all brands"}
            title={open ? "Show less" : "Show all"}
            className="flex size-8 items-center justify-center rounded-full text-heading transition hover:bg-foreground/5 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none"
          >
            <ChevronDown className={cn("size-5 transition-transform duration-500", open && "rotate-180")} aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-4">{brands.length ? tiles(first, true) : <p className="text-muted-foreground">No brands yet.</p>}</div>

      {rest.length > 0 && (
        // Animates the row height from 0 to its natural size, so the panel grows smoothly.
        <div
          id={id}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-700 ease-in-out",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          {/* inert: hidden cards can't be tabbed to or read out while closed. */}
          <div className="min-h-0 overflow-hidden" inert={!open}>
            <div className="pt-3">{tiles(rest)}</div>
          </div>
        </div>
      )}
    </section>
  );
}

function Tile({ item }: { item: ShopByItem }) {
  return (
    <Link
      href={`/brand/${item.slug}`}
      className="group flex items-center gap-2.5 rounded-2xl border bg-background p-2.5 transition hover:border-brand hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none sm:gap-3 sm:p-3"
    >
      {item.content}
    </Link>
  );
}
