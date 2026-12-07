"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AdminSearchBar } from "./admin-search-bar";
import { AdminReminders, hasReminders } from "./admin-reminders";
import type { AdminReminderCounts } from "@/server/queries/admin/dashboard";
import { cn } from "@/lib/utils";

/** List pages that have their own search box, so the main search bar is left out there. */
const PAGES_WITH_OWN_SEARCH = new Set([
  "/admin/products",
  "/admin/orders",
  "/admin/customers",
  "/admin/coupons",
  "/admin/catalogue",
]);

const REFRESH_MS = 30_000;

/**
 * Keeps the reminder counts current: starts from the server's numbers, then re-checks every
 * 30 seconds while the tab is visible, when the admin comes back to the tab, and on every page change
 * (so packing an order or restocking a product shows up straight away).
 */
function useLiveReminders(initial?: AdminReminderCounts, pathname?: string) {
  const [counts, setCounts] = useState(initial);

  useEffect(() => {
    let stopped = false;
    async function load() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/admin/reminders", { cache: "no-store" });
        if (res.ok && !stopped) setCounts(await res.json());
      } catch {
        // offline for a moment – keep the last numbers
      }
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("focus", load);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("focus", load);
    };
  }, [pathname]);

  return counts;
}

/** Row above every admin page: the search bar and, on wide screens, the rotating reminders. */
export function AdminTopBar({ reminders: initialReminders }: { reminders?: AdminReminderCounts }) {
  const pathname = usePathname();
  const reminders = useLiveReminders(initialReminders, pathname);
  // Only on top-level pages: individual pages (an order, a product, an add / edit form) have no search bar.
  const isTopLevel = pathname.split("/").filter(Boolean).length <= 2;
  const showSearch = isTopLevel && !PAGES_WITH_OWN_SEARCH.has(pathname);
  // Individual pages start straight with their back button and title: no search bar, no reminders.
  const showReminders = isTopLevel && hasReminders(reminders);
  if (!showSearch && !showReminders) return null;

  return (
    // Without the search bar only the reminders are left, and those show on wide screens only.
    <div className={cn("mb-5 items-center gap-3 print:hidden", showSearch ? "flex" : "hidden lg:flex")}>
      {showSearch && <AdminSearchBar />}
      <AdminReminders counts={reminders} />
    </div>
  );
}
