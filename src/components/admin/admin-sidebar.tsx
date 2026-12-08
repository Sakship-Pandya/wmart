"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { AdminSession } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { adminNavBadges, adminNavItems, isActiveNav, type AdminNavCounts } from "./admin-nav-links";

/** Cookie that remembers the collapsed sidebar (read by the admin layout, so there's no flicker). */
export const SIDEBAR_COOKIE = "wmart_admin_sidebar";

/** Label shown beside an icon when the sidebar is collapsed (hover or keyboard focus). */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="presentation"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-[-4px] admin-glass admin-glass-tip whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-heading opacity-0 transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

export function AdminLogo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link href="/admin" aria-label="WMart admin dashboard" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none">
      {collapsed ? (
        // Collapsed sidebar: the original WMart admin tile, a charcoal square with "W."
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-heading text-xl font-black text-white shadow-sm">
          W<span className="text-brand">.</span>
        </span>
      ) : (
        // The original WMart wordmark (as in the store header): charcoal W, orange Mart, plus the Admin chip.
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-[26px] leading-none font-black tracking-tight text-heading">
            W<span className="text-brand">Mart</span>
          </span>
          <span className="rounded-full bg-heading px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">Admin</span>
        </span>
      )}
    </Link>
  );
}

/**
 * Logo, grouped page links, View store, profile and Sign out.
 * Used by the desktop sidebar (collapsible) and the phone drawer (always expanded).
 */
export function AdminSidebarContent({
  session,
  counts,
  collapsed = false,
  footerExtra,
}: {
  session?: AdminSession | null;
  counts?: AdminNavCounts;
  collapsed?: boolean;
  footerExtra?: React.ReactNode;
}) {
  const pathname = usePathname();
  const badges = adminNavBadges(counts);
  const email = session?.email ?? "admin";
  const initial = email[0]?.toUpperCase() ?? "A";
  const sections = [...new Set(adminNavItems.map((i) => i.section))];

  const label = cn("truncate transition-[opacity] duration-200", collapsed && "pointer-events-none opacity-0");

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center px-4", collapsed && "px-[18px]")}>
        <AdminLogo collapsed={collapsed} />
      </div>

      {/* Collapsed: no scroll box, so the hover labels can show outside the narrow sidebar.
          Expanded: still scrolls on very short windows, but the scrollbar itself is hidden. */}
      <nav
        aria-label="Admin"
        className={cn(
          "flex-1 space-y-5 px-3 py-3",
          collapsed ? "overflow-visible" : "overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {sections.map((section, i) => (
          <div key={section} className="relative">
            {/* Collapsed: an orange stripe takes the place of the section name, so the groups stay apart. */}
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-x-0 top-[6px] mx-auto h-1 w-10 rounded-full bg-brand/70 transition-[opacity,transform] duration-200",
                  collapsed ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
                )}
              />
            )}
            <p
              className={cn(
                "mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 transition-opacity duration-200",
                collapsed && "opacity-0",
              )}
              aria-hidden={collapsed}
            >
              {section}
            </p>
            <ul className="space-y-0.5">
              {adminNavItems
                .filter((i) => i.section === section)
                .map(({ href, label: text, icon: Icon }) => {
                  const active = isActiveNav(href, pathname);
                  const badge = badges[href];
                  const count = badge && badge.value > 0 ? badge : undefined;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        aria-label={collapsed ? (count ? `${text}, ${count.value} ${count.label}` : text) : undefined}
                        className={cn(
                          "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
                          active ? "bg-brand/10 text-brand" : "text-gray-600 hover:bg-brand/5 hover:text-heading",
                        )}
                      >
                        {/* Active indicator bar */}
                        <span
                          aria-hidden
                          className={cn(
                            "absolute left-0 top-1/2 h-5 w-[3px] -translate-x-3 -translate-y-1/2 rounded-r-full bg-brand transition-all duration-200",
                            active ? "opacity-100" : "h-0 opacity-0",
                          )}
                        />
                        <Icon className={cn("size-[18px] shrink-0 transition-colors", active ? "text-brand" : "text-gray-400 group-hover:text-gray-600")} />
                        <span className={cn(label, "flex-1")}>{text}</span>
                        {count && (
                          <span
                            className={cn(
                              "rounded-full px-1.5 text-[10px] font-semibold leading-[18px] transition-all duration-200",
                              count.tone,
                              collapsed ? "absolute right-1 top-1 min-w-[16px] text-center leading-4 ring-2 ring-white" : "min-w-[20px] text-center",
                            )}
                            title={`${count.value} ${count.label}`}
                          >
                            {count.value > 99 ? "99+" : count.value}
                            <span className="sr-only"> {count.label}</span>
                          </span>
                        )}
                        {collapsed && (
                          <Tip>
                            {text}
                            {count && <span className="ml-1.5 text-gray-300">· {count.value}</span>}
                          </Tip>
                        )}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-1 border-t px-3 py-3">
        <Link
          href="/"
          target="_blank"
          aria-label={collapsed ? "View store (opens in a new tab)" : undefined}
          className="group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <ExternalLink className="size-[18px] shrink-0 text-gray-400 group-hover:text-gray-600" />
          <span className={label}>View store</span>
          {collapsed && <Tip>View store</Tip>}
        </Link>
        {footerExtra}
        <div className="group relative mt-1 flex items-center gap-3 rounded-lg px-2 py-2" tabIndex={collapsed ? 0 : -1}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">
            {initial}
          </span>
          <span className={cn("min-w-0 flex-1 leading-tight", label)}>
            <span className="block truncate text-sm font-medium text-gray-900">{email}</span>
            <span className="block text-xs text-gray-500">Administrator</span>
          </span>
          {collapsed && <Tip>{email}</Tip>}
        </div>
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            aria-label={collapsed ? "Sign out" : undefined}
            className="group relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="size-[18px] shrink-0 text-gray-400 group-hover:text-red-500" />
            <span className={label}>Sign out</span>
            {collapsed && <Tip>Sign out</Tip>}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Desktop / tablet sidebar (md and up): expands to 256 px or collapses to a 72 px icon strip. */
export function AdminSidebar({
  session,
  counts,
  defaultCollapsed = false,
}: {
  session?: AdminSession | null;
  counts?: AdminNavCounts;
  defaultCollapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "expanded"}; path=/admin; max-age=31536000; samesite=lax`;
  }

  return (
    // print:!hidden – left out when printing a tax invoice.
    <aside
      className={cn(
        "sticky top-0 z-30 hidden h-dvh shrink-0 border-r border-gray-200 bg-white transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:block print:!hidden",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <AdminSidebarContent
        session={session}
        counts={counts}
        collapsed={collapsed}
        footerExtra={
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="group relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[18px] shrink-0 text-gray-400 group-hover:text-gray-600" />
            ) : (
              <PanelLeftClose className="size-[18px] shrink-0 text-gray-400 group-hover:text-gray-600" />
            )}
            <span className={cn("truncate transition-opacity duration-200", collapsed && "opacity-0")}>Collapse</span>
            {collapsed && <Tip>Expand sidebar</Tip>}
          </button>
        }
      />
    </aside>
  );
}
