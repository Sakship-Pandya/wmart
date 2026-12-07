import { cn } from "@/lib/utils";

/**
 * Marks a block to rise and fade in when it scrolls into view. The animation itself is done
 * site-wide by <ScrollReveal> (shop layout); use this for blocks it wouldn't pick up on its own.
 * - entrance: also animate when the block is already on screen as the page opens (a CSS
 *   animation, so it plays on every load and refresh); `index` staggers a row one after another.
 */
export function Reveal({
  as: Tag = "div",
  className,
  entrance = false,
  index = 0,
  children,
}: {
  as?: "div" | "li" | "section" | "aside";
  className?: string;
  entrance?: boolean;
  index?: number;
  children: React.ReactNode;
}) {
  return (
    <Tag
      data-reveal={entrance ? "enter" : ""}
      style={entrance ? ({ "--reveal-i": index } as React.CSSProperties) : undefined}
      className={cn(className)}
    >
      {children}
    </Tag>
  );
}
