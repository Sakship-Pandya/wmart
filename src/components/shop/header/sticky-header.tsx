"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The part of the header that stays at the top while scrolling (logo, search, menus).
 * - Slides out of view while scrolling down and slides back on the first scroll up (like Amazon).
 *   It stays put while the pointer is over it or something inside has focus (typing a search, an open menu).
 * - Publishes the height it currently covers as the CSS variable --header-h (0 while hidden), so other
 *   sticky panels (shop filters, cart/checkout summary, FAQ help card…) sit just below it:
 *   top-[calc(var(--header-h)+1rem)] together with transition-[top].
 * - Gets a soft shadow once the page has scrolled, so it reads as floating above the content.
 *
 * It moves by changing `top`, not with a transform: a transform would make this the frame for "fixed"
 * children, pinning the phone bottom bar (rendered inside) to the header instead of the screen.
 */
export function StickyHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    // Scroll events already come at most once per frame; React skips re-renders when nothing changed.
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      setScrolled(y > 8);
      if (y <= el.offsetHeight) {
        setHidden(false); // near the top: always shown
      } else if (delta > 6) {
        // Scrolling down: hide, unless the shopper is using the header right now.
        const busy = el.matches(":hover") || el.contains(document.activeElement);
        if (!busy) setHidden(true);
      } else if (delta < -2) {
        setHidden(false); // first bit of scrolling up brings it back
      }
      if (Math.abs(delta) > 2) lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Keep --header-h in step with what the header covers on screen.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--header-h", `${hidden ? 0 : height}px`);
    return () => {
      root.style.removeProperty("--header-h");
    };
  }, [hidden, height]);

  return (
    <header
      ref={ref}
      style={{ top: hidden ? -height - 8 : 0 }}
      className={cn(
        // Solid background, no backdrop-blur (see the note above about fixed children).
        "sticky z-40 border-b bg-background transition-[top,box-shadow] duration-300 ease-out motion-reduce:transition-none",
        scrolled && !hidden && "shadow-[0_6px_24px_-12px_rgba(0,0,0,0.25)]",
      )}
    >
      {children}
    </header>
  );
}
