import { cache, Suspense } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { getCartCount } from "@/server/queries/cart";
import { listBrandsWithProducts, listCategoriesWithProducts, listNavCategories } from "@/server/queries/products";
import { LiveSearch } from "./header/live-search";
import { MiniCart } from "./header/mini-cart";
import { MobileNav } from "./header/mobile-nav";
import { AnnouncementBar } from "./header/announcement-bar";
import { HelpBar } from "./header/help-bar";
import { NavMenus } from "./header/nav-menus";
import { StickyHeader } from "./header/sticky-header";

// Header (layout borrowed from the Maximize theme):
//   1. scrolling announcement bar
//   2. sticky block: logo, search (with voice input), account, mini-cart;
//      desktop menu row: Today's deals, a brand drop-down per category, Brands, New arrivals
//   3. help row: Returns, FAQs, Track Order, Help & Support, phone, email, WhatsApp (desktop)
// On phones: logo, mini-cart and full-width search; menu, shop, deals and account live in the bottom bar.

/** Categories and brands that have products – loaded once per request even though two menus use them. */
const getMenuData = cache(async () => {
  const [categories, brands, navCategories] = await Promise.all([listCategoriesWithProducts(20), listBrandsWithProducts(30), listNavCategories(8)]);
  return { categories, brands, navCategories };
});

/** Orange bubble with the number of items in the cart (reads the cart cookie on each request). */
async function CartCount() {
  const count = await getCartCount();
  return (
    <>
      <span className="sr-only">Cart, {count} {count === 1 ? "item" : "items"}</span>
      {count > 0 && (
        <span aria-hidden className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full border-2 border-background bg-brand px-1 text-[10px] font-bold leading-4 text-brand-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </>
  );
}

async function DesktopNav() {
  const { navCategories, brands } = await getMenuData();
  return <NavMenus categories={navCategories} brands={brands} />;
}

async function PhoneMenu() {
  const { categories, brands } = await getMenuData();
  return <MobileNav categories={categories} brands={brands} />;
}

export function Header() {
  return (
    <>
      <AnnouncementBar />

      <StickyHeader>
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:gap-6 lg:py-3.5">
          {/* Phones/tablets: bottom bar + slide-in menu (no extra menu button up here). */}
          <Suspense fallback={null}>
            <PhoneMenu />
          </Suspense>

          <Link href="/" className="mr-auto text-[32px] font-black leading-none tracking-tight text-heading sm:text-[35px] lg:mr-0" aria-label="WMart home">
            W<span className="text-brand">Mart</span>
          </Link>

          <div className="hidden flex-1 lg:block">
            <LiveSearch />
          </div>

          <Link href="/account" aria-label="My account" className="hidden size-11 items-center justify-center rounded-full border transition hover:border-brand hover:text-brand lg:flex">
            <User className="size-5" />
          </Link>

          <MiniCart
            count={
              <Suspense fallback={<span className="sr-only">Cart</span>}>
                <CartCount />
              </Suspense>
            }
          />
        </div>

        {/* Desktop menu row: every category (with its brands) is already a drop-down here,
            so there's no separate "Categories" button. */}
        <nav aria-label="Main" className="mx-auto hidden max-w-7xl items-center px-2 pb-2 lg:flex">
          <Suspense fallback={<span className="h-10" />}>
            <DesktopNav />
          </Suspense>
        </nav>

        {/* Phones and tablets: full-width search under the logo */}
        <div className="px-4 pb-3 lg:hidden">
          <LiveSearch />
        </div>
      </StickyHeader>

      {/* Reads the page address (home page only), so it renders after the rest of the page. */}
      <Suspense fallback={null}>
        <HelpBar />
      </Suspense>
    </>
  );
}
