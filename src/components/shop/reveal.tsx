"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Rises and fades its content in when it scrolls into view (once).
 * Only content that starts below the screen is hidden first, so nothing flashes on load,
 * and without JavaScript, or with "reduce motion" turned on, everything is simply shown.
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
}: {
  as?: "div" | "li" | "section" | "aside";
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  // "static": shown as rendered. "waiting": hidden below the screen. "revealed": animating in.
  const [state, setState] = useState<"static" | "waiting" | "revealed">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen
    setState("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("revealed");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={cn(
        // The transition is only on while revealing, so hiding below-the-fold content is instant.
        state === "revealed" && "transition-[opacity,translate] duration-700 ease-out",
        state === "waiting" && "translate-y-8 opacity-0",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
