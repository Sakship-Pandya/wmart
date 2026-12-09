"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A vertical scroll box with no visible scrollbar. A soft orange glow shows on the top and/or
 * bottom edge while there is more to scroll that way, and fades out once that end is reached.
 * - className: the outer box; give it the height limit (max-h-…). The inner scroller inherits it.
 * - innerClassName: padding etc. for the scrolling content.
 */
export function ScrollFade({
  children,
  className,
  innerClassName,
  glow = "h-10",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  /** Height of the glow (Tailwind h-… class). */
  glow?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ up: false, down: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const up = el.scrollTop > 1;
      const down = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      setEdges((e) => (e.up === up && e.down === down ? e : { up, down }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    // Re-check when the box or its content changes size (filters load, window resizes…).
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const glowBase = cn("pointer-events-none absolute inset-x-0 z-10 transition-opacity duration-300", glow);

  return (
    <div className={cn("relative flex min-h-0 flex-col", className)}>
      <div
        ref={ref}
        className={cn(
          "max-h-[inherit] min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          innerClassName,
        )}
      >
        {/* One wrapper so the size observer sees the content grow or shrink. */}
        <div>{children}</div>
      </div>
      <span
        aria-hidden
        className={cn(glowBase, "top-0 rounded-t-xl bg-[radial-gradient(120%_100%_at_50%_0%,color-mix(in_oklab,var(--color-brand)_22%,transparent),transparent_75%)]", edges.up ? "opacity-100" : "opacity-0")}
      />
      <span
        aria-hidden
        className={cn(glowBase, "bottom-0 rounded-b-xl bg-[radial-gradient(120%_100%_at_50%_100%,color-mix(in_oklab,var(--color-brand)_22%,transparent),transparent_75%)]", edges.down ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
}
