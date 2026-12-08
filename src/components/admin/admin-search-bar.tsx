"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, ExternalLink, Loader2, Package, Search, ShoppingBag, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminNavItems } from "./admin-nav-links";

/**
 * Search bar at the top of every admin page, with results right underneath (no pop-up window):
 * type a page name, an order number (10034 / WM10034), a product title or part number, or a
 * customer's name, email or phone. ↑↓ to move, Enter to open, Esc to close.
 * Ctrl+K / ⌘K anywhere in the admin puts the cursor in the bar.
 */
type Hit = { href: string; title: string; detail?: string };
type Results = { orders: Hit[]; products: Hit[]; customers: Hit[] };
type Row = Hit & { group: string; icon: LucideIcon; newTab?: boolean };

const EMPTY: Results = { orders: [], products: [], customers: [] };

const pages: Row[] = [
  ...adminNavItems.map((i) => ({ href: i.href, title: i.label, group: "Pages", icon: i.icon })),
  { href: "/admin/products/new", title: "Add a product", group: "Pages", icon: Package },
  { href: "/", title: "View store", detail: "Opens in a new tab", group: "Pages", icon: ExternalLink, newTab: true },
];

export function AdminSearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Results>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [searchedFor, setSearchedFor] = useState(""); // query the current results belong to
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Ctrl+K / ⌘K: jump to the search bar. Clicking outside closes the results.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  // Search orders, products and customers 200 ms after typing stops.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (res.ok) {
          setResults(await res.json());
          setSearchedFor(q);
        }
      } catch {
        // aborted or offline – keep the previous results
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matchingPages = pages.filter((p) => p.title.toLowerCase().includes(q));
    if (q.length < 2) return matchingPages;
    return [
      ...results.orders.map((h) => ({ ...h, group: "Orders", icon: ShoppingBag })),
      ...results.products.map((h) => ({ ...h, group: "Products", icon: Package })),
      ...results.customers.map((h) => ({ ...h, group: "Customers", icon: User })),
      ...matchingPages,
    ];
  }, [query, results]);

  const showList = open && query.trim().length > 0;
  const current = Math.min(active, Math.max(rows.length - 1, 0));

  function go(row: Row | undefined) {
    if (!row) return;
    setOpen(false);
    setQuery("");
    setResults(EMPTY);
    setSearchedFor("");
    setActive(0);
    inputRef.current?.blur();
    if (row.newTab) window.open(row.href, "_blank", "noopener");
    else router.push(row.href);
  }

  return (
    <div ref={boxRef} className={cn("relative z-20 w-full print:hidden", className)}>
      <div className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/80 px-4 transition focus-within:border-brand focus-within:bg-white focus-within:ring-3 focus-within:ring-brand/15 hover:border-gray-300">
        {loading ? (
          <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
        ) : (
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        )}
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              return;
            }
            if (!showList) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive(Math.min(current + 1, rows.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive(Math.max(current - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(rows[current]);
            }
          }}
          placeholder="Search orders, products, customers or pages…"
          aria-label="Search the admin"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && rows[current] ? `${listId}-${current}` : undefined}
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="hidden shrink-0 rounded-md border border-gray-200 bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-gray-400 md:inline-block" aria-hidden>
          Ctrl K
        </kbd>
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Search results"
          className="absolute inset-x-0 top-full mt-2 max-h-[min(60vh,28rem)] overflow-y-auto admin-glass p-1.5 text-popover-foreground animate-in fade-in-0 zoom-in-95 duration-150"
        >
          {rows.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
              {query.trim().length >= 2 && searchedFor !== query.trim() ? "Searching…" : "Nothing found."}
            </li>
          )}
          {rows.map((row, i) => {
            const Icon = row.icon;
            const firstOfGroup = i === 0 || rows[i - 1].group !== row.group;
            return (
              <li key={`${row.group}-${row.href}`} role="presentation">
                {firstOfGroup && (
                  <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{row.group}</p>
                )}
                <button
                  type="button"
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === current}
                  onMouseMove={() => i !== current && setActive(i)}
                  onClick={() => go(row)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    i === current ? "bg-brand/10 text-brand" : "text-heading",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{row.title}</span>
                    {row.detail && <span className="block truncate text-xs text-muted-foreground">{row.detail}</span>}
                  </span>
                  {i === current && <CornerDownLeft className="size-3.5 shrink-0" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
