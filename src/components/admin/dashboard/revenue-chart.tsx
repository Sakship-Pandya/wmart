"use client";

import { useId, useState } from "react";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type Day = { day: string; revenue: number; orders: number };

const dayLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "UTC" });
const compact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 });
const asDate = (day: string) => new Date(`${day}T00:00:00Z`);

// Drawing space of the SVG; it is stretched to the card, so only paths live in it (strokes don't scale).
const W = 700;
const H = 220;
const TOP = 10;

/** A round axis maximum (1, 2, 2.5 or 5 × 10ⁿ per gridline) that sits just above the data. */
function niceMax(max: number, lines = 4) {
  if (max <= 0) return 100_00 * lines; // ₹100 a line when there are no sales yet
  const raw = max / lines;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * pow;
  return step * lines;
}

/** Smooth line through the points that never overshoots (monotone cubic), so it can't dip below ₹0. */
function smoothPath(pts: [number, number][]) {
  const n = pts.length;
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  const slope = pts.slice(0, -1).map(([x, y], i) => (pts[i + 1][1] - y) / (pts[i + 1][0] - x));
  const tangent = pts.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1];
    const b = slope[i];
    return a * b <= 0 ? 0 : 2 / (1 / a + 1 / b);
  });
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = (x1 - x0) / 3;
    d += ` C${x0 + h},${y0 + tangent[i] * h} ${x1 - h},${y1 - tangent[i + 1] * h} ${x1},${y1}`;
  }
  return d;
}

/**
 * Revenue per day for the last 14 days as an animated area chart (single series, so no legend:
 * the card title names it). Hover, touch or arrow keys show a day's revenue and order count; the
 * best day is marked in amber. A screen-reader table carries the same data.
 */
export function RevenueChart({ daily }: { daily: Day[] }) {
  const gradientId = `rev-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [active, setActive] = useState<number | null>(null);

  const n = daily.length;
  const top = niceMax(Math.max(...daily.map((d) => d.revenue), 0));
  const xPct = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const yPct = (v: number) => ((TOP + (1 - v / top) * (H - TOP)) / H) * 100;
  const pts = daily.map((d, i) => [(xPct(i) / 100) * W, (yPct(d.revenue) / 100) * H] as [number, number]);
  const line = smoothPath(pts);
  const area = `${line} L${W},${H} L0,${H} Z`;

  const bestIndex = daily.reduce((b, d, i) => (d.revenue > daily[b].revenue ? i : b), 0);
  const best = daily[bestIndex];
  const hasSales = best.revenue > 0;
  const mid = Math.floor((n - 1) / 2);
  const shown = active !== null ? daily[active] : null;

  const pick = (clientX: number, rect: DOMRect) => {
    const i = Math.round(((clientX - rect.left) / rect.width) * (n - 1));
    setActive(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <div>
      <div className="flex h-60 gap-3">
        {/* Y axis labels */}
        <div className="relative w-12 shrink-0 text-right text-[11px] tabular-nums text-gray-400" aria-hidden>
          {[0, 1, 2, 3, 4].map((g) => (
            <span key={g} className="absolute right-0 -translate-y-1/2" style={{ top: `${yPct((top * g) / 4)}%` }}>
              {compact.format((top * g) / 4 / 100)}
            </span>
          ))}
        </div>

        <div
          className="relative min-w-0 flex-1 touch-pan-y rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          tabIndex={0}
          role="img"
          aria-label={`Revenue per day for the last ${n} days${hasSales ? `, best day ${dayLabel.format(asDate(best.day))} at ${formatPrice(best.revenue)}` : ""}. Use the left and right arrow keys to read each day.`}
          onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              const step = e.key === "ArrowRight" ? 1 : -1;
              setActive((a) => Math.max(0, Math.min(n - 1, (a ?? (step > 0 ? -1 : n)) + step)));
            } else if (e.key === "Escape") setActive(null);
          }}
        >
          {/* Recessive gridlines */}
          {[0, 1, 2, 3, 4].map((g) => (
            <div
              key={g}
              aria-hidden
              className={cn("absolute inset-x-0 border-t", g === 0 ? "border-gray-200" : "border-dashed border-gray-100")}
              style={{ top: `${yPct((top * g) / 4)}%` }}
            />
          ))}

          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="admin-reveal absolute inset-0 size-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradientId})`} />
            <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {/* Best day marker */}
          {hasSales && (
            <div aria-hidden className="admin-fade-in pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${xPct(bestIndex)}%`, top: `${yPct(best.revenue)}%` }}>
              <span className="block size-2.5 rounded-full bg-amber-500 ring-[3px] ring-white" />
              <span className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded bg-amber-50 px-1.5 py-px text-[10px] font-semibold whitespace-nowrap text-amber-700 ring-1 ring-amber-200">
                Best
              </span>
            </div>
          )}

          {/* Hover crosshair, dot and tooltip */}
          {shown && active !== null && (
            <>
              <div aria-hidden className="pointer-events-none absolute inset-y-0 border-l border-dashed border-brand/40" style={{ left: `${xPct(active)}%` }} />
              <span
                aria-hidden
                className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand shadow"
                style={{ left: `${xPct(active)}%`, top: `${yPct(shown.revenue)}%` }}
              />
              <div
                aria-live="polite"
                className={cn(
                  "admin-glass admin-glass-tip pointer-events-none absolute top-0 z-10 min-w-36 rounded-xl px-3 py-2 text-xs",
                  xPct(active) < 18 ? "translate-x-2" : xPct(active) > 82 ? "-translate-x-[calc(100%+0.5rem)]" : "-translate-x-1/2",
                )}
                style={{ left: `${xPct(active)}%` }}
              >
                <p className="font-medium text-gray-500">
                  {weekday.format(asDate(shown.day))}, {dayLabel.format(asDate(shown.day))}
                  {active === n - 1 && " · Today"}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-heading tabular-nums">{formatPrice(shown.revenue)}</p>
                <p className="text-gray-500 tabular-nums">
                  {shown.orders} {shown.orders === 1 ? "order" : "orders"}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* X axis labels: every other day on wider screens, first / middle / last on phones */}
      <div className="relative mt-2 ml-15 h-4 text-[11px] text-gray-400" aria-hidden>
        {daily.map((d, i) => {
          const edge = i === 0 ? "translate-x-0" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2";
          const onPhone = i === 0 || i === mid || i === n - 1;
          const onWide = onPhone || (n - 1 - i) % 2 === 0;
          if (!onWide) return null;
          return (
            <span key={d.day} className={cn("absolute whitespace-nowrap", edge, !onPhone && "hidden sm:block")} style={{ left: `${xPct(i)}%` }}>
              {i === n - 1 ? "Today" : dayLabel.format(asDate(d.day))}
            </span>
          );
        })}
      </div>

      {!hasSales && <p className="mt-3 text-center text-xs text-muted-foreground">No sales in the last {n} days.</p>}

      <table className="sr-only">
        <caption>Revenue per day, last {n} days</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Revenue</th>
            <th scope="col">Orders</th>
          </tr>
        </thead>
        <tbody>
          {daily.map((d) => (
            <tr key={d.day}>
              <td>{dayLabel.format(asDate(d.day))}</td>
              <td>{formatPrice(d.revenue)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
