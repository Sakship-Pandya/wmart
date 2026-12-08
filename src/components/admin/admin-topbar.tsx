"use client";

import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronDown, ExternalLink, LogOut, Menu, Package, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { AdminSession } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { AdminSearchBar } from "./admin-search-bar";
import { AdminSidebarContent } from "./admin-sidebar";
import { adminPageTitle, type AdminNavCounts } from "./admin-nav-links";

const iconButton =
  "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none data-[popup-open]:bg-gray-50 data-[popup-open]:text-gray-900";

/**
 * Sticky top bar on every admin page: page title, the admin search (orders, products,
 * customers, pages – Ctrl+K), things that need attention, and the profile menu.
 * On phones it also holds the ☰ button that slides the navigation in as a drawer.
 */
export function AdminTopbar({ session, counts }: { session?: AdminSession | null; counts?: AdminNavCounts }) {
  const pathname = usePathname();
  const router = useRouter();
  const title = adminPageTitle(pathname);
  const logoutRef = useRef<HTMLFormElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the phone drawer after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setDrawerOpen(false);
  }

  const orders = counts?.ordersToProcess ?? 0;
  const restock = counts?.needsRestock ?? 0;
  const attention = orders + restock;
  const email = session?.email ?? "admin";
  const initial = email[0]?.toUpperCase() ?? "A";

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200/80 bg-white print:hidden">
      {/* Left: page title · centre: wide search (grows) · right: bell + profile pinned to the right edge. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6 md:h-[68px] md:flex-nowrap md:gap-x-4 md:py-0 lg:px-8">
        {/* Phones: navigation drawer */}
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger aria-label="Open admin menu" className={cn(iconButton, "md:hidden")}>
            <Menu className="size-[18px]" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 gap-0 bg-white p-0">
            <SheetTitle className="sr-only">Admin menu</SheetTitle>
            <AdminSidebarContent session={session} counts={counts} />
          </SheetContent>
        </Sheet>

        <div className="min-w-0 shrink-0 xl:w-48">
          <p className="hidden text-xs font-medium text-gray-400 sm:block">Admin</p>
          <h2 className="truncate text-base font-semibold leading-tight text-gray-900">{title}</h2>
        </div>

        {/* One search bar: centred and stretching in the row on tablets and up, on its own row (last) on phones. */}
        <div className="order-last flex w-full basis-full justify-center md:order-none md:min-w-0 md:flex-1 md:basis-auto md:px-2 xl:px-6">
          <AdminSearchBar className="w-full md:max-w-2xl xl:max-w-3xl" />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Needs attention */}
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={attention > 0 ? `${attention} items need attention` : "Nothing needs attention"} className={iconButton}>
              <Bell className="size-[18px]" />
              {attention > 0 && (
                <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-[18px] text-white ring-2 ring-white">
                  {attention > 99 ? "99+" : attention}
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-1.5">
              <div className="px-2 pt-1.5 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Needs attention</div>
              <DropdownMenuItem onClick={() => router.push("/admin/orders")} className="cursor-pointer gap-3 rounded-md px-2 py-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <ShoppingBag className="size-4" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-gray-900">{orders} orders to process</span>
                  <span className="block text-xs text-gray-500">Pending, confirmed or packed</span>
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/admin/products?status=needs-restock")} className="cursor-pointer gap-3 rounded-md px-2 py-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Package className="size-4" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-gray-900">{restock} products to restock</span>
                  <span className="block text-xs text-gray-500">Low or out of stock</span>
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Account menu for ${email}`}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg pr-1.5 pl-1 transition hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none data-[popup-open]:bg-gray-100"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">{initial}</span>
              <span className="hidden text-left leading-tight xl:block">
                <span className="block text-sm font-semibold text-heading">Admin</span>
                <span className="block max-w-36 truncate text-[11px] text-gray-500">{email}</span>
              </span>
              <ChevronDown className="hidden size-4 text-gray-400 sm:block" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60 p-1.5">
              <div className="px-2 py-2">
                <p className="truncate text-sm font-medium text-gray-900">{email}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => window.open("/", "_blank", "noopener")} className="cursor-pointer gap-2 rounded-md">
                <ExternalLink className="size-4" /> View store
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => logoutRef.current?.requestSubmit()}
                className="cursor-pointer gap-2 rounded-md text-red-600 focus:bg-red-50 focus:text-red-700"
              >
                <LogOut className="size-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <form ref={logoutRef} action="/api/auth/logout" method="POST" className="hidden" />
        </div>
      </div>

    </header>
  );
}
