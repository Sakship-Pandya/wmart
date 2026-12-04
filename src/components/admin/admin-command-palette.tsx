"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, ExternalLink, Loader2, Package, Search, ShoppingBag, User, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { adminNavItems } from "./admin-nav-links";

/**
 * Ctrl+K / ⌘K "jump to" box for the admin: type a page name, an order number (10034 / WM10034),
 * a product title or part number, or a customer's name, email or phone, then press Enter.
 * Opened with the keyboard shortcut anywhere in the admin, or with <AdminPaletteButton>.
 */
const OPEN_EVENT = "wmart-admin-palette:open";

export function openAdminPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type Hit = { href: string; title: string; detail?: string };
type Results = { orders: Hit[]; products: Hit[]; customers: Hit[] };
type Row = Hit & { group: string; icon: LucideIcon; newTab?: boolean };

const EMPTY: Results = { orders: [], products: [], customers: [] };

const extraPages: Row[] = [
  { href: "/admin/products/new", title: "Add a product", group: "Pages", icon: Package },
  { href: "/", title: "View store", detail: "Opens in a new tab", group: "Pages", icon: ExternalLink, newTab: true },
];

export function AdminCommandPalette() {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Results>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);

  // Ctrl+K / ⌘K anywhere, and the open event from the rail / phone buttons.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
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
        if (res.ok) setResults(await res.json());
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
    const pages: Row[] = [
      ...adminNavItems.map((i) => ({ href: i.href, title: i.label, group: "Pages", icon: i.icon })),
      ...extraPages,
    ].filter((p) => !q || p.title.toLowerCase().includes(q));
    if (q.length < 2) return pages;
    return [
      ...results.orders.map((h) => ({ ...h, group: "Orders", icon: ShoppingBag })),
      ...results.products.map((h) => ({ ...h, group: "Products", icon: Package })),
      ...results.customers.map((h) => ({ ...h, group: "Customers", icon: User })),
      ...pages,
    ];
  }, [query, results]);

  const current = Math.min(active, Math.max(rows.length - 1, 0));

  function close() {
    setOpen(false);
    setQuery("");
    setResults(EMPTY);
    setActive(0);
  }

  function go(row: Row | undefined) {
    if (!row) return;
    close();
    if (row.newTab) window.open(row.href, "_blank", "noopener");
    else router.push(row.href);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <DialogContent
        showCloseButton={false}
        initialFocus={inputRef}
        className="top-[15%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Jump to</DialogTitle>
        <div className="flex items-center gap-2 border-b px-4">
          {loading ? <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" /> : <Search className="size-4 shrink-0 text-muted-foreground" />}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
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
            placeholder="Jump to a page, order no., product, customer…"
            aria-label="Jump to"
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={rows[current] ? `${listId}-${current}` : undefined}
            autoComplete="off"
            className="h-13 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded-md border px-1.5 py-0.5 text-[10px] text-muted-foreground">Esc</kbd>
        </div>

        <ul id={listId} role="listbox" aria-label="Results" className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
          {rows.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">{loading ? "Searching…" : "Nothing found."}</li>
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
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm",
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

        <p className="flex gap-4 border-t px-4 py-2 text-[11px] text-muted-foreground">
          <span>↑↓ move</span>
          <span>Enter open</span>
          <span>Ctrl K toggle</span>
        </p>
      </DialogContent>
    </Dialog>
  );
}
