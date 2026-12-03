import { cn } from "@/lib/utils";

/**
 * Marks a block to rise and fade in when it scrolls into view. The animation itself is done
 * site-wide by <ScrollReveal> (shop layout); use this for blocks it wouldn't pick up on its own.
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
  return (
    <Tag data-reveal="" className={cn(className)}>
      {children}
    </Tag>
  );
}
