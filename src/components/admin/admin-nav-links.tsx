import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Upload,
  Users,
  TicketPercent,
} from "lucide-react";

// Admin navigation, shared by the desktop sidebar, the phone drawer and the search bar.
// `section` only groups the links visually in the sidebar. Categories and brands share one page
// (dev-ui's /admin/catalogue, with a Categories / Brands switch).
export const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, section: "Overview" },
  { href: "/admin/products", label: "Products", icon: Package, section: "Catalogue" },
  { href: "/admin/catalogue", label: "Categories & brands", icon: Layers, section: "Catalogue" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, section: "Sales" },
  { href: "/admin/customers", label: "Customers", icon: Users, section: "Sales" },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent, section: "Sales" },
  { href: "/admin/import", label: "Bulk import", icon: Upload, section: "Tools" },
] as const;

/** Other sections that belong to a nav item (the add / edit pages of categories and brands). */
const ALSO_ACTIVE: Partial<Record<string, string[]>> = { "/admin/catalogue": ["/admin/categories", "/admin/brands"] };

export type AdminNavHref = (typeof adminNavItems)[number]["href"];
export type AdminNavBadge = { value: number; label: string; tone: string };

export interface AdminNavCounts {
  ordersToProcess: number;
  needsRestock: number;
}

/** Badge counts on the nav: orders waiting for you, products to restock. */
export function adminNavBadges(counts?: AdminNavCounts): Partial<Record<AdminNavHref, AdminNavBadge>> {
  return counts
    ? {
        "/admin/orders": { value: counts.ordersToProcess, label: "orders to process", tone: "bg-brand text-brand-foreground" },
        "/admin/products": { value: counts.needsRestock, label: "products need restocking", tone: "bg-amber-500 text-white" },
      }
    : {};
}

/**
 * Is `href` the page being shown? Dashboard only matches exactly; others match their sub-pages too,
 * and "Categories & brands" also stays lit on the category / brand add and edit pages.
 */
export function isActiveNav(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return [href, ...(ALSO_ACTIVE[href] ?? [])].some((h) => pathname === h || pathname.startsWith(`${h}/`));
}

/** Title for the top bar, from the URL. */
export function adminPageTitle(pathname: string): string {
  if (/^\/admin\/orders\/[^/]+\/invoice$/.test(pathname)) return "Tax invoice";
  if (/^\/admin\/orders\/[^/]+$/.test(pathname)) return "Order details";
  if (/^\/admin\/customers\/[^/]+$/.test(pathname)) return "Customer";
  if (pathname === "/admin/products/new") return "Add product";
  if (/^\/admin\/products\/[^/]+\/edit$/.test(pathname)) return "Edit product";
  if (pathname === "/admin/coupons/new") return "Add coupon";
  if (/^\/admin\/coupons\/[^/]+\/edit$/.test(pathname)) return "Edit coupon";
  if (pathname === "/admin/categories/new") return "Add category";
  if (/^\/admin\/categories\/[^/]+$/.test(pathname)) return "Edit category";
  if (pathname === "/admin/brands/new") return "Add brand";
  if (/^\/admin\/brands\/[^/]+$/.test(pathname)) return "Edit brand";
  const item = [...adminNavItems].reverse().find((i) => isActiveNav(i.href, pathname));
  return item?.label ?? "Admin";
}
