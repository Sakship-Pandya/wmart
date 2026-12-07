// Look of the main admin search bar, shared by every search box in the admin:
// rounded box, soft orange glow from the top-right corner on hover / while typing.
export const searchFieldBox =
  "relative isolate flex h-11 items-center gap-2.5 rounded-2xl border bg-background px-4 shadow-xs transition duration-500 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklab,var(--color-brand)_16%,transparent),transparent_70%)] before:opacity-0 before:transition-opacity before:duration-500 focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/20 focus-within:before:opacity-100 hover:border-brand/25 hover:before:opacity-100";

export const searchFieldIcon = "size-4 shrink-0 text-muted-foreground";

export const searchFieldInput =
  "h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden";

/** The small "Search" button inside the box. */
export const searchFieldButton = "-mr-2 h-7 shrink-0 rounded-xl px-2.5 text-xs";
