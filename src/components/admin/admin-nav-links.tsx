import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Upload,
  Users,
  TicketPercent,
  Tag,
} from "lucide-react";

// Admin navigation, shared by the desktop sidebar, the phone drawer and the search bar.
// Links and order are unchanged; `section` only groups them visually in the sidebar.
export const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, section: "Overview" },
  { href: "/admin/products", label: "Products", icon: Package, section: "Catalogue" },
  { href: "/admin/categories", label: "Categories", icon: Layers, section: "Catalogue" },
  { href: "/admin/brands", label: "Brands", icon: Tag, section: "Catalogue" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, section: "Sales" },
  { href: "/admin/customers", label: "Customers", icon: Users, section: "Sales" },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent, section: "Sales" },
  { href: "/admin/import", label: "Bulk import", icon: Upload, section: "Tools" },
] as const;

/** Other sections that belong to a nav item (the add / edit pages of categories and brands). */
const ALSO_ACTIVE: Partial<Record<string, string[]>> = { "/admin/catalogue": ["/admin/categories", "/admin/brands"] };

export function isNavActive(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return [href, ...(ALSO_ACTIVE[href] ?? [])].some((h) => pathname === h || pathname.startsWith(`${h}/`));
}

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

/** Is `href` the page being shown? Dashboard only matches exactly; others match their sub-pages too. */
export function isActiveNav(href: string, pathname: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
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
  const item = [...adminNavItems].reverse().find((i) => isActiveNav(i.href, pathname));
  return item?.label ?? "Admin";
}
