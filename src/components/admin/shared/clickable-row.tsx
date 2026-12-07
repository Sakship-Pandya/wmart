"use client";

import { useRouter } from "next/navigation";
import { TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** Clicks on these keep their own job instead of opening the row. */
const INTERACTIVE = "a, button, input, label, select, textarea, [role=checkbox], [role=menuitem], [data-no-row-click]";

/**
 * Table row that opens `href` when clicked anywhere on it, not just on its title link.
 * Links, buttons and checkboxes inside the row still work as before; Ctrl/⌘-click opens a new tab.
 */
export function ClickableRow({ href, className, onClick, ...props }: React.ComponentProps<typeof TableRow> & { href: string }) {
  const router = useRouter();
  return (
    <TableRow
      {...props}
      className={cn("cursor-pointer", className)}
      onMouseEnter={() => router.prefetch(href)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        const target = e.target as HTMLElement;
        // Pop-ups (menus, dialogs) opened from the row live elsewhere in the page but still bubble here.
        if (!e.currentTarget.contains(target) || target.closest(INTERACTIVE)) return;
        if (window.getSelection()?.toString()) return; // selecting text to copy
        if (e.metaKey || e.ctrlKey) window.open(href, "_blank");
        else router.push(href);
      }}
    />
  );
}
