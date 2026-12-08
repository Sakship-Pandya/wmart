"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type ThemedSelectOption = { value: string; label: string; disabled?: boolean };

// The select library treats "" as "nothing chosen", so options whose value is "" (such as "All brands")
// are stored under this key instead and turned back into "" on the way out.
const EMPTY = "__empty__";
const toInner = (v: string) => (v === "" ? EMPTY : v);
const toOuter = (v: string) => (v === EMPTY ? "" : v);

const sizes = {
  /** Filter bars: compact. */
  sm: "h-8 min-w-36 rounded-lg px-2.5 text-xs",
  /** Admin forms: same height as the text inputs. */
  default: "h-9 w-full rounded-md px-3 text-sm",
  /** Store forms: rounded like the store's text inputs. */
  pill: "h-10 w-full rounded-full px-4 text-sm",
};

/**
 * Site-themed replacement for a native <select>: white box, orange border and ring while open,
 * rounded menu with orange highlight. Works controlled (value + onValueChange) or inside a
 * <form> (name + defaultValue), like a native select.
 */
export function ThemedSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  id,
  placeholder = "Choose…",
  required,
  disabled,
  size = "default",
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: {
  options: ThemedSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  size?: keyof typeof sizes;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const hasEmptyOption = options.some((o) => o.value === "" && !o.disabled);
  // A "" that isn't a real option (e.g. "Choose a state") means nothing is chosen yet: show the placeholder.
  const inner = (v: string | undefined) => (v === undefined ? undefined : v === "" && !hasEmptyOption ? null : toInner(v));
  const items = Object.fromEntries(options.filter((o) => !(o.value === "" && o.disabled)).map((o) => [toInner(o.value), o.label]));

  return (
    <Select
      items={items}
      name={name}
      required={required}
      disabled={disabled}
      {...(value !== undefined ? { value: inner(value) } : { defaultValue: inner(defaultValue) ?? null })}
      onValueChange={(v) => onValueChange?.(v == null ? "" : toOuter(String(v)))}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        className={cn(
          "justify-between gap-2 border-input bg-background font-medium text-heading shadow-xs transition hover:border-brand/50 focus-visible:border-brand focus-visible:ring-brand/20 data-popup-open:border-brand data-popup-open:ring-3 data-popup-open:ring-brand/20 dark:bg-background [&_[data-slot=select-value]]:flex-1 [&_[data-slot=select-value]]:truncate",
          sizes[size],
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      {/* Grows to fit the longest option (never narrower than the button), so text never runs under the ✓. */}
      <SelectContent
        alignItemWithTrigger={false}
        sideOffset={6}
        className="w-max max-w-[min(24rem,var(--available-width))] min-w-[max(var(--anchor-width),11rem)] rounded-xl border p-1.5 shadow-lg ring-0"
      >
        {options
          .filter((o) => !(o.value === "" && o.disabled))
          .map((o) => (
            <SelectItem
              key={o.value}
              value={toInner(o.value)}
              disabled={o.disabled}
              className="cursor-pointer gap-3 rounded-lg py-2 pr-10 pl-3 text-sm text-heading focus:bg-brand/10 focus:text-brand data-highlighted:bg-brand/10 data-highlighted:text-brand data-selected:bg-brand/10 data-selected:font-semibold data-selected:text-brand [&_svg]:text-brand"
            >
              {o.label}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
}
