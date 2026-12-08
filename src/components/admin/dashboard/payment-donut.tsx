"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type Mix = { method: string; orders: number; revenue: number };

const METHODS: Record<string, { label: string; color: string }> = {
  COD: { label: "Cash on Delivery", color: "var(--chart-2)" },
  PAYU: { label: "PayU (online)", color: "var(--chart-1)" },
};
const describe = (method: string) => METHODS[method] ?? { label: method, color: "#9ca3af" };
/** Orders list filtered to this payment method over the same 30 days. */
const ordersHref = (method: string) => `/admin/orders?method=${encodeURIComponent(method)}&days=30`;

/**
 * Orders by payment method (30 days) as a donut that grows in on load. The centre shows the total,
 * or the hovered / focused method; the legend below lists orders, share and revenue in text, so
 * nothing depends on colour alone.
 */
export function PaymentDonut({ mix }: { mix: Mix[] }) {
  const [active, setActive] = useState<string | null>(null);
  const router = useRouter();
  const total = mix.reduce((s, p) => s + p.orders, 0);
  const totalRevenue = mix.reduce((s, p) => s + p.revenue, 0);
  const rows = [...mix].sort((a, b) => b.orders - a.orders);

  if (total === 0) {
    return <p className="py-10 text-center text-xs text-muted-foreground">No orders in the last 30 days.</p>;
  }

  // Circle of circumference 100, so each slice's dash length is its percentage.
  const R = 15.9155;
  const GAP = rows.length > 1 ? 1.2 : 0;
  const pcts = rows.map((p) => (p.orders / total) * 100);
  const slices = rows.map((p, i) => ({
    ...p,
    pct: pcts[i],
    dash: Math.max(pcts[i] - GAP, 0.01),
    start: pcts.slice(0, i).reduce((s, x) => s + x, 0),
  }));
  const focus = slices.find((s) => s.method === active);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative size-44">
        <svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden>
          <circle cx="21" cy="21" r={R} fill="none" stroke="#f3f4f6" strokeWidth="5" />
          {slices.map((s) => (
            <circle
              key={s.method}
              cx="21"
              cy="21"
              r={R}
              fill="none"
              stroke={describe(s.method).color}
              strokeWidth={active === s.method ? 6 : 5}
              strokeDasharray={`${s.dash} ${100 - s.dash}`}
              strokeDashoffset={-s.start}
              className={cn("admin-donut cursor-pointer transition-[stroke-width,opacity] duration-200", active && active !== s.method && "opacity-40")}
              onPointerEnter={() => setActive(s.method)}
              onPointerLeave={() => setActive(null)}
              onClick={() => router.push(ordersHref(s.method))}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {focus ? (
            <>
              <span className="text-2xl font-bold text-heading tabular-nums">{Math.round(focus.pct)}%</span>
              <span className="max-w-24 text-[11px] leading-tight text-muted-foreground">{describe(focus.method).label}</span>
            </>
          ) : (
            <>
              <span className="text-2xl font-bold text-heading tabular-nums">{total}</span>
              <span className="text-[11px] text-muted-foreground">{total === 1 ? "order" : "orders"}</span>
            </>
          )}
        </div>
      </div>

      <ul className="w-full space-y-1">
        {slices.map((s) => (
          <li key={s.method}>
            <Link
              href={ordersHref(s.method)}
              title={`View ${describe(s.method).label} orders`}
              onPointerEnter={() => setActive(s.method)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(s.method)}
              onBlur={() => setActive(null)}
              className={cn(
                "group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                active === s.method ? "bg-gray-50" : "hover:bg-gray-50",
              )}
            >
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: describe(s.method).color }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-heading">{describe(s.method).label}</span>
                <span className="block text-xs text-muted-foreground tabular-nums">
                  {s.orders} {s.orders === 1 ? "order" : "orders"} · {Math.round(s.pct)}%
                </span>
              </span>
              <span className="text-sm font-semibold text-heading tabular-nums">{formatPrice(s.revenue)}</span>
              <ArrowRight
                className={cn(
                  "size-3.5 shrink-0 text-muted-foreground transition-[opacity,transform]",
                  active === s.method ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                )}
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
      <p className="w-full border-t pt-3 text-xs text-muted-foreground">
        Total <span className="font-semibold text-heading tabular-nums">{formatPrice(totalRevenue)}</span> in 30 days
      </p>
    </div>
  );
}
