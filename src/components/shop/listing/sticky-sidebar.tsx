import { ScrollFade } from "@/components/ui/scroll-fade";

/**
 * Filter sidebar: scrolls with the page until it reaches the header, then stays pinned while the
 * products continue. Whatever doesn't fit the screen scrolls inside the panel (pointer over it +
 * wheel/touch), with no visible scrollbar and a soft orange glow on the edge that has more.
 * It sits inside the grid's sidebar cell, which is as tall as the product column, so once the
 * products end it is released and both columns finish on the same line above the footer.
 */
export function StickySidebar({ children }: { children: React.ReactNode }) {
  return (
    <ScrollFade
      // -ml-2 with pl-2/py-1 inside: room for checkboxes, focus rings and the price slider's handles,
      // which the scroll box would otherwise clip, without moving the filters out of line with the page.
      className="sticky top-[calc(var(--header-h,0px)+1rem)] -ml-2 max-h-[calc(100dvh-var(--header-h,0px)-2rem)] transition-[top,max-height] duration-300 ease-out motion-reduce:transition-none"
      // overscroll-auto: at the panel's own top or bottom, the wheel carries on scrolling the page.
      innerClassName="overscroll-auto py-1 pr-2 pl-2"
    >
      {children}
    </ScrollFade>
  );
}
