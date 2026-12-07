"use client";

import { useEffect } from "react";

/**
 * Site-wide "rise and fade in when scrolled into view" (the effect first made for the FAQ page).
 * Mounted once in the shop layout; it picks up blocks on every page, including content that
 * streams in later or arrives with client-side navigation:
 * - each top-level block of a page, every item of a grid (product cards, tiles…), footer columns,
 * - anything marked with data-reveal (see <Reveal>).
 * Only things that start below the screen are hidden, so nothing flashes on load; with
 * "reduce motion" on (or without JavaScript) everything is simply shown.
 *
 * Everything runs through the Web Animations API and a WeakMap, never through attributes,
 * classes or inline styles: React may still be hydrating streamed parts of the page, and
 * changing the HTML under it would cause hydration mismatches.
 */
const CANDIDATES = ["[data-reveal]", "main > * > *", "main .grid > *", "footer .grid > *"].join(",");

const STAGGER_MS = 70;
const MAX_STAGGER = 6;
const DURATION_MS = 700;
const HIDDEN: Keyframe = { opacity: 0, translate: "0 2rem" };
const SHOWN: Keyframe = { opacity: 1, translate: "0 0" };

type State = { hold?: Animation };

/** <Reveal entrance index={i}> keeps its own order and pace (110 ms apart) when revealed by scrolling too. */
function entranceDelay(el: Element) {
  const i = Number.parseInt((el as HTMLElement).style.getPropertyValue("--reveal-i"), 10);
  return Number.isFinite(i) ? i * 110 : undefined;
}

export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.body;
    const seen = new WeakMap<Element, State>();

    // Items that come into view together (a row of cards) appear one after another.
    const reveal = (els: Element[]) => {
      els.forEach((el, n) => {
        observer.unobserve(el);
        const state = seen.get(el);
        if (!state?.hold) return;
        state.hold.cancel();
        state.hold = undefined;
        el.animate([HIDDEN, SHOWN], {
          duration: DURATION_MS,
          delay: entranceDelay(el) ?? Math.min(n, MAX_STAGGER) * STAGGER_MS,
          easing: "ease-out",
          fill: "backwards",
        });
      });
    };

    const observer = new IntersectionObserver(
      (entries) => reveal(entries.filter((e) => e.isIntersecting).map((e) => e.target)),
      { rootMargin: "0px 0px -8% 0px" },
    );

    const scan = () => {
      for (const el of root.querySelectorAll<HTMLElement>(CANDIDATES)) {
        if (seen.has(el)) continue;
        const state: State = {};
        seen.set(el, state);
        // Leave alone: anything already on screen, invisible, fixed to the screen, or holding
        // something fixed (a translate would make that stick to this block instead of the screen),
        // or holding entrance cards (they come in one by one themselves; fading the block would hide that).
        const box = el.getBoundingClientRect();
        if (box.height === 0 || box.top < window.innerHeight || getComputedStyle(el).position === "fixed" || el.querySelector(".fixed, [data-reveal=enter]")) {
          continue;
        }
        // An entrance block (<Reveal entrance>) that starts below the screen waits for the scroll
        // instead of playing its on-load CSS animation unseen.
        for (const a of el.getAnimations()) if (a instanceof CSSAnimation) a.cancel();
        state.hold = el.animate([HIDDEN, HIDDEN], { duration: 1, fill: "forwards" });
        state.hold.pause();
        state.hold.currentTime = 1;
        observer.observe(el);
      }
    };

    // A fast scroll (End key, scrollbar drag, jump link) can carry a block from below the screen
    // to above it without it ever "intersecting"; show anything that is no longer below the screen.
    let scrollFrame = 0;
    const onScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        const passed: Element[] = [];
        for (const el of root.querySelectorAll(CANDIDATES)) {
          if (seen.get(el)?.hold && el.getBoundingClientRect().top < window.innerHeight) passed.push(el);
        }
        if (passed.length) reveal(passed);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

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
