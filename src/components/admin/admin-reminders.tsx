"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Banknote, CreditCard, Package, PackageX, PhoneCall, Truck, type LucideIcon } from "lucide-react";
import type { AdminReminderCounts } from "@/server/queries/admin/dashboard";

type Reminder = { text: string; href: string; icon: LucideIcon };

const EVERY_MS = 5000;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function buildReminders(c: AdminReminderCounts): Reminder[] {
  const list: (Reminder | false)[] = [
    c.codToConfirm > 0 && {
      text: `${plural(c.codToConfirm, "COD order", "COD orders")} to confirm with the customer`,
      href: "/admin/orders?status=PENDING&method=COD",
      icon: PhoneCall,
    },
    c.payuUnpaid > 0 && {
      text: `${plural(c.payuUnpaid, "online order is", "online orders are")} waiting for payment`,
      href: "/admin/orders?status=PENDING&method=PAYU",
      icon: CreditCard,
    },
    c.toPack > 0 && {
      text: `${plural(c.toPack, "order", "orders")} to pack`,
      href: "/admin/orders?status=CONFIRMED",
      icon: Package,
    },
    c.toShip > 0 && {
      text: `${plural(c.toShip, "packed order", "packed orders")} to hand to the courier`,
      href: "/admin/orders?status=PACKED",
      icon: Truck,
    },
    c.codCash > 0 && {
      text: `COD cash still to collect for ${plural(c.codCash, "delivered order", "delivered orders")}`,
      href: "/admin/orders?status=DELIVERED&method=COD&payment=PENDING",
      icon: Banknote,
    },
    c.outOfStock > 0 && {
      text: `${plural(c.outOfStock, "product is", "products are")} out of stock`,
      href: "/admin/products?status=out-of-stock",
      icon: PackageX,
    },
    c.lowStock > 0 && {
      text: `${plural(c.lowStock, "product is", "products are")} running low on stock`,
      href: "/admin/products?status=low-stock",
      icon: AlertTriangle,
    },
  ];
  return list.filter((r): r is Reminder => Boolean(r));
}

/** True when at least one reminder would be shown. */
export function hasReminders(c?: AdminReminderCounts): boolean {
  return !!c && buildReminders(c).length > 0;
}

/** Strip beside the admin search bar that keeps cycling through what is waiting on the admin. */
export function AdminReminders({ counts }: { counts?: AdminReminderCounts }) {
  const items = counts ? buildReminders(counts) : [];
  const [index, setIndex] = useState(0);

  // Moves to the next reminder every few seconds.
  useEffect(() => {
    if (items.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % items.length), EVERY_MS);
    return () => clearTimeout(t);
  }, [index, items.length]);

  if (items.length === 0) return null;

  const current = index % items.length;
  const item = items[current];
  const Icon = item.icon;

  return (
    <div className="relative hidden h-11 min-w-0 flex-1 items-center overflow-hidden rounded-2xl border bg-background px-2 shadow-xs transition-colors duration-500 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklab,var(--color-brand)_16%,transparent),transparent_70%)] before:opacity-0 before:transition-opacity before:duration-500 hover:border-brand/25 hover:before:opacity-100 lg:flex print:hidden">
      <Link
        key={current}
        href={item.href}
        className="group relative flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm motion-safe:animate-rise-in"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Icon className="size-3.5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1 truncate font-medium text-heading">{item.text}</span>
        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
      </Link>
    </div>
  );
}
