"use client";

import { useRef, useState } from "react";
import { Layers, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

export type CatalogueTab = "categories" | "brands";

const TABS: { id: CatalogueTab; label: string; icon: typeof Layers; hint: string }[] = [
  { id: "categories", label: "Categories", icon: Layers, hint: "Types of part sold in the store" },
  { id: "brands", label: "Brands", icon: Tag, hint: "Laptop and accessory manufacturers" },
];

/**
 * Categories | Brands switch for the combined page. The orange pill slides to the chosen side
 * and the table slides in from that direction. Both tables stay mounted, so a search typed in
 * one is still there after switching back.
 */
export function CatalogueSwitch({
  initialTab,
  counts,
  categories,
  brands,
}: {
  initialTab: CatalogueTab;
  counts: Record<CatalogueTab, number>;
  categories: React.ReactNode;
  brands: React.ReactNode;
}) {
  const [tab, setTab] = useState<CatalogueTab>(initialTab);
  // Which way the new table moves in: Brands is on the right, so it comes from the right.
  const [direction, setDirection] = useState<"left" | "right" | null>(null);
  const buttons = useRef<Record<CatalogueTab, HTMLButtonElement | null>>({ categories: null, brands: null });

  function choose(next: CatalogueTab) {
    if (next === tab) return;
    setDirection(next === "brands" ? "right" : "left");
    setTab(next);
    // Keep the choice in the address (for refresh and the back link from the edit pages) without reloading.
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(window.history.state, "", url);
  }

  const index = TABS.findIndex((t) => t.id === tab);

  return (
    <div className="space-y-5">
      {/* Title on the left, switch on the right. */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories &amp; brands</h1>
          <p className="text-sm text-muted-foreground">{TABS[index].hint}</p>
        </div>
        <div
          role="tablist"
          aria-label="Show categories or brands"
          className="relative grid grid-cols-2 rounded-full border-2 border-brand/30 bg-background p-1.5 shadow-sm"
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const next = e.key === "ArrowRight" ? "brands" : "categories";
            choose(next);
            buttons.current[next]?.focus();
          }}
        >
          {/* Sliding orange pill behind the chosen option. */}
          <span
            aria-hidden
            className="absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-brand shadow-md shadow-brand/30 transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{ transform: `translateX(${index * 100}%)` }}
          />
          {TABS.map((t) => {
            const active = t.id === tab;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  buttons.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={`catalogue-tab-${t.id}`}
                aria-selected={active}
                aria-controls={`catalogue-panel-${t.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => choose(t.id)}
                className={cn(
                  "relative z-10 flex min-w-40 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-base font-semibold transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand/40",
                  active ? "text-brand-foreground" : "text-muted-foreground hover:text-heading",
                )}
              >
                <Icon className="size-4.5" aria-hidden />
                {t.label}
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums transition-colors duration-300",
                    active ? "bg-white/25 text-brand-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {counts[t.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* The whole table card (search, Add button and rows) slides in. */}
      <div className="overflow-hidden">
        {TABS.map((t) => (
          <div
            key={t.id}
            role="tabpanel"
            id={`catalogue-panel-${t.id}`}
            aria-labelledby={`catalogue-tab-${t.id}`}
            hidden={t.id !== tab}
            data-slide={direction ?? "right"}
            className={cn(
              t.id === tab && direction === "right" && "motion-safe:animate-slide-from-right",
              t.id === tab && direction === "left" && "motion-safe:animate-slide-from-left",
            )}
          >
            {t.id === "categories" ? categories : brands}
          </div>
        ))}
      </div>
    </div>
  );
}
