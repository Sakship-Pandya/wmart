"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgePercent, Menu, Store, User } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type MenuItem = { name: string; slug: string; count: number };

// Shop, Deals and My account are in the bottom bar, so the menu only lists the other pages.
const pages = [
  { href: "/", label: "Home" },
  { href: "/shop?sort=latest", label: "New arrivals" },
  { href: "/track-order", label: "Track order" },
  { href: "/pages/refund-policy", label: "Returns & exchange" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact us" },
];

/**
 * Phones and tablets: a bar fixed to the bottom (Shop, Deals, Menu, My account) and the slide-in
 * menu it opens, with "Menu" and "Categories" tabs. The cart stays in the header (with its count).
 */
export function MobileNav({ categories, brands }: { categories: MenuItem[]; brands: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"menu" | "categories">("menu");
  const close = () => setOpen(false);
  const openMenu = (t: "menu" | "categories") => {
    setTab(t);
    setOpen(true);
  };

  const barItem = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-heading";

  return (
    <>

      <nav aria-label="Quick links" className="glass-bar fixed inset-x-0 bottom-0 z-30 flex border-t bg-background/95 backdrop-blur lg:hidden">
        <Link href="/shop" className={barItem}>
          <Store className="size-5" aria-hidden /> Shop
        </Link>
        <Link href="/shop?sort=discount" className={barItem}>
          <BadgePercent className="size-5" aria-hidden /> Deals
        </Link>
        <button type="button" onClick={() => openMenu("categories")} className={barItem}>
          <Menu className="size-5" aria-hidden /> Menu
        </button>
        <Link href="/account" className={barItem}>
          <User className="size-5" aria-hidden /> My account
        </Link>
      </nav>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[85vw] overflow-y-auto sm:max-w-sm">
          <SheetHeader>
            <SheetTitle className="text-xl font-bold">
              W<span className="text-brand">Mart</span>
            </SheetTitle>
          </SheetHeader>
          <div className="flex border-b px-4" role="tablist">
            {(["menu", "categories"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn("flex-1 border-b-2 py-2.5 text-sm font-bold uppercase tracking-wide", tab === t ? "border-brand text-heading" : "border-transparent text-muted-foreground")}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="px-4 pb-8" role="tabpanel">
            {tab === "menu" ? (
              <ul className="divide-y">
                {pages.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} onClick={close} className="block py-3 font-medium text-heading hover:text-brand">{p.label}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-6 pt-2">
                <ul className="divide-y">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/c/${c.slug}`} onClick={close} className="flex justify-between py-3 font-medium text-heading hover:text-brand">
                        {c.name} <span className="text-sm text-muted-foreground">{c.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Brands</p>
                  <div className="flex flex-wrap gap-2">
                    {brands.map((b) => (
                      <Link key={b.slug} href={`/brand/${b.slug}`} onClick={close} className="rounded-full border px-3 py-1 text-sm hover:border-brand hover:text-brand">
                        {b.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
