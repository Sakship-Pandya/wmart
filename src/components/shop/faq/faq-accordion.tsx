"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shop/reveal";

export type FaqItem = { q: string; a: React.ReactNode };

/**
 * FAQ questions. One answer is open at a time; answers slide open and closed
 * (grid rows 0fr → 1fr, so the height animates without measuring the text).
 * Each question rises into view as the page scrolls.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <ol className="space-y-4">
      {items.map((f, i) => {
        const isOpen = open === i;
        const panelId = `${baseId}-panel-${i}`;
        const buttonId = `${baseId}-button-${i}`;
        return (
          <Reveal as="li" key={f.q}>
            <div
              className={cn(
                "rounded-2xl border bg-card transition-[border-color,background-color,box-shadow] duration-300",
                isOpen ? "border-brand/40 bg-brand/[0.03] shadow-sm" : "hover:border-brand/30",
              )}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full cursor-pointer items-center gap-4 rounded-2xl p-5 text-left outline-none focus-visible:ring-3 focus-visible:ring-brand/30 md:p-6"
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-colors duration-300",
                      isOpen ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-base font-semibold text-heading md:text-lg">{f.q}</span>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full border transition duration-300",
                      isOpen ? "rotate-45 border-brand text-brand" : "text-muted-foreground",
                    )}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                inert={!isOpen}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-6 leading-relaxed text-muted-foreground md:px-20">{f.a}</div>
                </div>
              </div>
            </div>
          </Reveal>
        );
      })}
    </ol>
  );
}
