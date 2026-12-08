"use client";

import { useRouter } from "next/navigation";
import { TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** Clicks on these keep their own job instead of opening the row. */
const INTERACTIVE = "a, button, input, label, select, textarea, [role=checkbox], [role=menuitem], [data-no-row-click]";

/**
 * Table row that opens `href` when clicked anywhere on it. Titles inside stay plain text.
 * Links, buttons and checkboxes inside the row still work as before; Ctrl/⌘-click opens a new tab.
 * The row can be focused with Tab and opened with Enter, since the title is no longer a link.
 */
export function ClickableRow({
  href,
  className,
  onClick,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof TableRow> & { href: string }) {
  const router = useRouter();
  const open = (newTab: boolean) => (newTab ? window.open(href, "_blank") : router.push(href));
  return (
    <TableRow
      {...props}
      tabIndex={0}
      className={cn(
        "cursor-pointer focus-visible:bg-brand/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand/50",
        className,
      )}
      onMouseEnter={() => router.prefetch(href)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        const target = e.target as HTMLElement;
        // Pop-ups (menus, dialogs) opened from the row live elsewhere in the page but still bubble here.
        if (!e.currentTarget.contains(target) || target.closest(INTERACTIVE)) return;
        if (window.getSelection()?.toString()) return; // selecting text to copy
        open(e.metaKey || e.ctrlKey);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.key !== "Enter" || e.target !== e.currentTarget) return;
        e.preventDefault();
        open(e.metaKey || e.ctrlKey);
      }}
    />
  );
}
