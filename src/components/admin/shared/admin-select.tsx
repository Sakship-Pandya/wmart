"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type AdminSelectOption = { value: string; label: string };

/**
 * Drop-down for admin forms and filters: same behaviour as a native <select> (controlled value,
 * keyboard, label via id / aria-label), but its list is a glass pop-up like the rest of the admin
 * instead of the browser's own menu.
 */
export function AdminSelect({
  value,
  onValueChange,
  options,
  disabled,
  id,
  "aria-label": ariaLabel,
  size = "default",
  className,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: AdminSelectOption[];
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  /** "sm" = 32 px tall, for filter rows; "default" = 36 px, for forms. */
  size?: "sm" | "default";
  className?: string;
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(v) => {
        if (typeof v === "string") onValueChange(v);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "w-full cursor-pointer bg-background hover:border-gray-300 data-popup-open:border-brand data-popup-open:ring-3 data-popup-open:ring-brand/15",
          size === "sm" ? "!h-8 text-xs" : "!h-9",
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="w-auto min-w-(--anchor-width) max-w-[min(24rem,calc(100vw-2rem))] p-1">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className={cn("cursor-pointer rounded-lg py-1.5 pl-2", size === "sm" ? "text-xs" : "text-sm")}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
