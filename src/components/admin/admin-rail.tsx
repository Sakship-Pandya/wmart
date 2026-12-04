"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Search } from "lucide-react";
import type { AdminSession } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { adminNavItems, type AdminNavBadge, type AdminNavHref } from "./admin-nav-links";
import { openAdminPalette } from "./admin-command-palette";

/** Label that slides out to the right of a rail icon on hover or keyboard focus. */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="presentation"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-heading px-2.5 py-1.5 text-xs font-medium text-background opacity-0 shadow-lg transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

// Item height and gaps follow the screen height (13 items must always fit without scrolling):
// 44 px buttons on tall screens, shrinking to 30 px on short laptop / browser windows.
const itemClass =
  "group relative flex h-[clamp(30px,5.4dvh,44px)] w-11 items-center justify-center rounded-2xl transition-colors focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none";

/**
 * Desktop / tablet admin navigation (md and up): a slim strip of icons on the left.
 * Names show on hover; the search button (or Ctrl+K) opens the "jump to" palette.
 * Phones use AdminMobileNav instead.
 */
export function AdminRail({
  session,
  badges,
}: {
  session?: AdminSession | null;
  badges: Partial<Record<AdminNavHref, AdminNavBadge>>;
}) {
  const pathname = usePathname();
  const initial = session?.email?.[0]?.toUpperCase() ?? "A";

  return (
    // print:!hidden – left out when printing a tax invoice.
    <aside className="sticky top-0 z-30 hidden h-dvh w-[72px] shrink-0 flex-col items-center justify-between gap-[clamp(4px,1.5dvh,16px)] border-r bg-background py-[clamp(8px,2dvh,16px)] md:flex print:!hidden">
      <div className="flex flex-col items-center gap-[clamp(6px,2dvh,20px)]">
        <Link href="/admin" aria-label="WMart admin dashboard" className={cn(itemClass, "bg-heading text-background")}>
          <span className="text-xl font-black">
            W<span className="text-brand">.</span>
          </span>
          <Tip>WMart admin</Tip>
        </Link>

        <button type="button" onClick={openAdminPalette} aria-label="Search and jump to (Ctrl K)" className={cn(itemClass, "border bg-muted/50 text-muted-foreground hover:text-brand")}>
          <Search className="size-[18px]" />
          <Tip>
            Search <kbd className="ml-1 rounded border border-background/30 px-1 text-[10px]">Ctrl K</kbd>
          </Tip>
        </button>

        <nav aria-label="Admin" className="flex flex-col items-center gap-[clamp(2px,0.6dvh,6px)]">
          {adminNavItems.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
            const badge = badges[href];
            const count = badge && badge.value > 0 ? badge : undefined;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={count ? `${label}, ${count.value} ${count.label}` : label}
                className={cn(itemClass, active ? "bg-brand text-brand-foreground shadow-md shadow-brand/30" : "text-heading hover:bg-muted")}
              >
                <Icon className="size-[18px]" />
                {count && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -right-1 -top-1 min-w-[18px] rounded-full px-1 text-center text-[10px] font-semibold leading-[18px] ring-2 ring-background",
                      count.tone,
                    )}
                  >
                    {count.value > 99 ? "99+" : count.value}
                  </span>
                )}
                <Tip>
                  {label}
                  {count && <span className="ml-1.5 opacity-70">· {count.value} {count.label}</span>}
                </Tip>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-[clamp(2px,0.6dvh,6px)]">
        <Link href="/" target="_blank" aria-label="View store (new tab)" className={cn(itemClass, "text-muted-foreground hover:bg-muted hover:text-brand")}>
          <ExternalLink className="size-[18px]" />
          <Tip>View store</Tip>
        </Link>
        <form action="/api/auth/logout" method="POST">
          <button type="submit" aria-label="Sign out" className={cn(itemClass, "cursor-pointer text-muted-foreground hover:bg-destructive/10 hover:text-destructive")}>
            <LogOut className="size-[18px]" />
            <Tip>Sign out</Tip>
          </button>
        </form>
        <span tabIndex={0} aria-label={`Signed in as ${session?.email ?? "admin"}`} className={cn(itemClass, "cursor-default")}>
          <span className="flex size-[clamp(26px,4.4dvh,36px)] items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">{initial}</span>
          <Tip>{session?.email ?? "Admin"}</Tip>
        </span>
      </div>
    </aside>
  );
}
