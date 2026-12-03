"use client";

import { useEffect } from "react";

/**
 * Site-wide "rise and fade in when scrolled into view" (the effect first made for the FAQ page).
 * Mounted once in the shop layout; it picks up blocks on every page, including content that
 * streams in later or arrives with client-side navigation:
 * - each top-level block of a page, every item of a grid (product cards, tiles…), footer columns,
 * - anything marked with data-reveal (see <Reveal>).
 * Only things that start below the screen are hidden, so nothing flashes on load; with
 * "reduce motion" on (or without JavaScript) everything is simply shown. Styles: globals.css.
 */
const CANDIDATES = [
  "[data-reveal]",
  "main > * > *",
  "main .grid > *",
  "footer .grid > *",
].join(",");

const STAGGER_MS = 70;
const MAX_STAGGER = 6;

export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.body;

    // Items that come into view together (a row of cards) appear one after another.
    const reveal = (els: HTMLElement[]) => {
      els.forEach((el, n) => {
        observer.unobserve(el);
        el.style.transitionDelay = `${Math.min(n, MAX_STAGGER) * STAGGER_MS}ms`;
        el.dataset.reveal = "revealed";
        // Clean up afterwards so nothing (delay, translate) lingers on the element.
        window.setTimeout(() => {
          el.style.transitionDelay = "";
          el.dataset.reveal = "done";
        }, 1200);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => reveal(entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)),
      { rootMargin: "0px 0px -8% 0px" },
    );

    // A fast scroll (End key, scrollbar drag, jump link) can carry a block from below the screen
    // to above it without it ever "intersecting"; show anything that is no longer below the screen.
    let scrollFrame = 0;
    const onScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        const passed = [...root.querySelectorAll<HTMLElement>('[data-reveal="waiting"]')].filter(
          (el) => el.getBoundingClientRect().top < window.innerHeight,
        );
        if (passed.length) reveal(passed);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const scan = () => {
      for (const el of root.querySelectorAll<HTMLElement>(CANDIDATES)) {
        if (el.dataset.reveal) continue; // already handled (<Reveal> marks blocks with an empty value)
        // Leave alone: anything already on screen, invisible, fixed to the screen, or holding
        // something fixed (a transform would make that stick to this block instead of the screen).
        const box = el.getBoundingClientRect();
        if (box.height === 0 || box.top < window.innerHeight || getComputedStyle(el).position === "fixed" || el.querySelector(".fixed")) {
          el.dataset.reveal = "done";
          continue;
        }
        el.dataset.reveal = "waiting";
        observer.observe(el);
      }
    };

    // After hydration, then whenever new content arrives (Suspense streaming, page changes).
    const frame = requestAnimationFrame(scan);
    let pending = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(scan);
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onScroll);
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
