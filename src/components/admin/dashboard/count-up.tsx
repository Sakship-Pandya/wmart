"use client";

import { useEffect, useRef } from "react";
import { formatPrice } from "@/lib/format";

const plain = new Intl.NumberFormat("en-IN");

/**
 * A number that counts up from 0 when the dashboard opens. The server-rendered text is already the
 * final value (so it is right without JavaScript and for screen readers); the animation only
 * rewrites the visible digits, and is skipped when the user prefers reduced motion.
 * `kind="price"` takes paise, like formatPrice.
 */
export function CountUp({ value, kind = "number", duration = 900 }: { value: number; kind?: "price" | "number"; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => (kind === "price" ? formatPrice(n) : plain.format(n));

  useEffect(() => {
    const el = ref.current;
    if (!el || value === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fmt = (n: number) => (kind === "price" ? formatPrice(n) : plain.format(n));
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = fmt(value);
    };
  }, [value, kind, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}
