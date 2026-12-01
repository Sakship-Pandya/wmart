"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The part of the header that stays at the top while scrolling (logo, search, menus).
 * - Publishes its height as the CSS variable --header-h, so other sticky panels (shop filters,
 *   cart/checkout summary, FAQ help card…) can sit just below it: top-[calc(var(--header-h)+1rem)].
 * - Gets a soft shadow once the page has scrolled, so it reads as floating above the content.
 */
export function StickyHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty("--header-h", `${el.offsetHeight}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      root.style.removeProperty("--header-h");
    };
  }, []);

  return (
    <header
      ref={ref}
      className={cn(
        // Solid background, no backdrop-blur: a backdrop-filter would make this the frame for
        // "fixed" children, pinning the phone bottom bar (rendered inside) to the header instead of the screen.
        "sticky top-0 z-40 border-b bg-background transition-shadow duration-300",
        scrolled && "shadow-[0_6px_24px_-12px_rgba(0,0,0,0.25)]",
      )}
    >
      {children}
    </header>
  );
}
