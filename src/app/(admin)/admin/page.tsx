import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ClickableRow } from "@/components/admin/shared/clickable-row";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  IndianRupee,
  Package,
  PackageCheck,
  Phone,
  Plus,
  ShoppingBag,
  Tags,
  TrendingDown,
  TrendingUp,
  Truck,
  Upload,
  Users,
  Layers,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/admin/shared/status-pill";
import { RevenueChart } from "@/components/admin/dashboard/revenue-chart";
import { PaymentDonut } from "@/components/admin/dashboard/payment-donut";
import { CountUp } from "@/components/admin/dashboard/count-up";
import { getAdminSalesDashboard } from "@/server/queries/admin/dashboard";
import { getAdminDashboardSummary } from "@/server/queries/admin/products";
import { formatPrice } from "@/lib/format";
import { shortenText } from "@/lib/text";
import { asAddress, formatDateTimeIST, formatOrderNumber, orderStatusInfo, paymentStatusInfo } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Dashboard | WMart Admin",
};

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-heading">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sales, orders that need you, and stock alerts. Times in IST.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/import" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "bg-white")}>
            <Upload className="mr-1.5 size-4" />
            Bulk import
          </Link>
          <Link href="/admin/products/new" className={cn(buttonVariants({ size: "sm" }), "shadow-sm shadow-brand/20")}>
            <Plus className="mr-1.5 size-4" />
            Add product
          </Link>
        </div>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

/** White card on the grey admin canvas. */
function Panel({ className, children, i = 0 }: { className?: string; children: React.ReactNode; i?: number }) {
  return (
    <section
      data-admin-rise
      style={{ "--rise-i": i } as React.CSSProperties}
      className={cn("min-w-0 rounded-xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]", className)}
    >
      {children}
    </section>
  );
}

function PanelHeader({ title, description, children, icon: Icon }: { title: string; description?: React.ReactNode; children?: React.ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-heading">
          {Icon && <Icon className="size-4 text-amber-500" />}
          {title}
        </h2>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

const linkClass = "inline-flex items-center gap-1 rounded-md text-xs font-medium text-brand transition-colors hover:text-[#9a3b00]";

async function DashboardContent() {
  const [d, catalogue] = await Promise.all([getAdminSalesDashboard(), getAdminDashboardSummary()]);
  const { sales, actions } = d;
  const m = catalogue.metrics;

  // This week vs the week before, from the same 14 daily buckets the chart uses.
  const half = Math.floor(d.daily.length / 2);
  const sum = (days: typeof d.daily) => days.reduce((s, x) => s + x.revenue, 0);
  const thisWeek = sum(d.daily.slice(half));
  const lastWeek = sum(d.daily.slice(0, half));
  const weekChange = lastWeek > 0 ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100) : null;
  const spark = d.daily.map((x) => x.revenue);

  const attention = [
    { label: "COD to confirm", value: actions.codToConfirm, hint: "Call / WhatsApp the customer", href: "/admin/orders?status=PENDING&method=COD", icon: Phone, tone: "gold" },
    { label: "PayU not paid", value: actions.payuUnpaid, hint: "Pending or failed payment", href: "/admin/orders?status=PENDING&method=PAYU", icon: CreditCard, tone: "rust" },
    { label: "To pack", value: actions.toPack, hint: "Confirmed orders", href: "/admin/orders?status=CONFIRMED", icon: Package, tone: "pumpkin" },
    { label: "To ship", value: actions.toShip, hint: "Packed, book Delhivery", href: "/admin/orders?status=PACKED", icon: PackageCheck, tone: "terracotta" },
    { label: "In transit", value: actions.inTransit, hint: "With Delhivery", href: "/admin/orders?status=SHIPPED", icon: Truck, tone: "cinnamon" },
    {
      label: "COD cash due",
      value: actions.codCashPending.orders,
      hint: actions.codCashPending.amount ? `${formatPrice(actions.codCashPending.amount)} from Delhivery` : "Nothing due",
      href: "/admin/orders?status=DELIVERED&method=COD&payment=PENDING",
      icon: Banknote,
      tone: "chocolate",
    },
  ] as const;
  const attentionTotal = attention.reduce((s, a) => s + a.value, 0);

  return (
    <div className="space-y-6">
      {/* Sales */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          i={0}
          title="Today's revenue"
          icon={IndianRupee}
          value={sales.today.revenue}
          price
          sub={`${sales.today.orders} ${sales.today.orders === 1 ? "order" : "orders"} · yesterday ${formatPrice(sales.today.yesterdayRevenue)}`}
          change={sales.today.changeVsYesterday}
          changeLabel="vs yesterday"
          spark={spark}
        />
        <StatCard
          i={1}
          title="Last 7 days"
          icon={ShoppingBag}
          value={sales.week.revenue}
          price
          sub={`${sales.week.orders} ${sales.week.orders === 1 ? "order" : "orders"}`}
          change={weekChange}
          changeLabel="vs previous 7 days"
          spark={spark.slice(half)}
        />
        <StatCard
          i={2}
          title="Last 30 days"
          icon={TrendingUp}
          value={sales.month.revenue}
          price
          sub={`${sales.month.orders} ${sales.month.orders === 1 ? "order" : "orders"}`}
          change={sales.month.changeVsPrevious}
          changeLabel="vs previous 30 days"
        />
        <StatCard
          i={3}
          title="Average order"
          icon={Users}
          value={sales.averageOrder}
          price
          empty={!sales.averageOrder}
          sub={`${d.customers.total} customers · ${d.customers.newLast30} new in 30 days`}
        />
      </div>

      {/* Needs attention */}
      <section aria-labelledby="attention-heading" className="space-y-3" data-admin-rise style={{ "--rise-i": 4 } as React.CSSProperties}>
        <div className="flex items-center gap-2">
          <h2 id="attention-heading" className="text-[15px] font-semibold text-heading">
            Needs attention
          </h2>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
              attentionTotal > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-700",
            )}
          >
            {attentionTotal > 0 ? `${attentionTotal} open` : "All clear"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {attention.map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none motion-reduce:hover:translate-y-0",
                a.value > 0 ? "border-gray-200" : "border-gray-200/70",
              )}
            >
              {a.value > 0 && <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", toneBar[a.tone])} />}
              <div className="flex items-start justify-between gap-2">
                <span className={cn("flex size-8 items-center justify-center rounded-lg", a.value > 0 ? toneIcon[a.tone] : "bg-gray-100 text-gray-400")}>
                  <a.icon className="size-4" />
                </span>
                <ArrowUpRight className="size-4 text-gray-300 transition-colors group-hover:text-brand" aria-hidden />
              </div>
              <p className={cn("mt-3 text-2xl font-semibold tabular-nums", a.value === 0 ? "text-gray-300" : "text-heading")}>{a.value}</p>
              <p className="mt-0.5 text-[13px] font-medium text-gray-700">{a.label}</p>
              <p className="truncate text-[11px] text-muted-foreground">{a.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Revenue chart + payment mix */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel i={5} className="lg:col-span-2">
          <PanelHeader title="Revenue, last 14 days" description="Paid and pending orders; cancelled, returned and failed payments excluded.">
            <div className="text-right">
              <p className="text-lg font-semibold text-heading tabular-nums">{formatPrice(sum(d.daily))}</p>
              <p className="text-xs text-muted-foreground tabular-nums">{d.daily.reduce((s, x) => s + x.orders, 0)} orders</p>
            </div>
          </PanelHeader>
          <div className="px-5 pb-5">
            <RevenueChart daily={d.daily} />
          </div>
        </Panel>

        <Panel i={6}>
          <PanelHeader title="Payment method" description="Orders, last 30 days" />
          <div className="px-5 pb-5">
            <PaymentDonut mix={d.paymentMix} />
          </div>
        </Panel>
      </div>

      {/* Recent orders + top products */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel i={7} className="lg:col-span-2">
          <PanelHeader title="Recent orders" description="Latest 6">
            <Link href="/admin/orders" className={linkClass}>
              All orders <ArrowRight className="size-3" />
            </Link>
          </PanelHeader>
          {d.recentOrders.length === 0 ? (
            <p className="px-5 pb-8 text-center text-xs text-muted-foreground">No orders yet.</p>
          ) : (
            <>
              {/* Tablets and up: table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-y border-gray-100 bg-gray-50/60 text-left text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                      <th className="px-5 py-2.5 font-semibold">Order</th>
                      <th className="px-3 py-2.5 font-semibold">Customer</th>
                      <th className="px-3 py-2.5 font-semibold">Status</th>
                      <th className="px-5 py-2.5 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {d.recentOrders.map((o) => (
                      <ClickableRow key={o.id} href={`/admin/orders/${o.id}`} className="border-b-0 hover:bg-gray-50/70">
                        <td className="px-5 py-3 align-top">
                          <span className="font-semibold text-gray-900">{formatOrderNumber(o.orderNumber)}</span>
                          <p className="text-xs whitespace-nowrap text-muted-foreground">{formatDateTimeIST(o.createdAt)}</p>
                        </td>
                        <td className="max-w-[14rem] px-3 py-3 align-top">
                          <p className="truncate font-medium text-gray-800">{asAddress(o.shippingAddress)?.fullName ?? o.email}</p>
                          <p className="text-xs text-muted-foreground">{o.paymentMethod === "COD" ? "Cash on Delivery" : "PayU"}</p>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="flex flex-wrap gap-1">
                            <StatusPill tone={orderStatusInfo[o.status].tone} label={orderStatusInfo[o.status].label} />
                            <StatusPill
                              tone={paymentStatusInfo[o.paymentStatus].tone}
                              label={o.paymentMethod === "COD" ? `COD · ${paymentStatusInfo[o.paymentStatus].label}` : paymentStatusInfo[o.paymentStatus].label}
                            />
                          </div>
                        </td>
                        <td className="px-5 py-3 text-right align-top font-semibold text-heading tabular-nums">{formatPrice(o.total)}</td>
                      </ClickableRow>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Phones: stacked rows */}
              <ul className="divide-y divide-gray-100 border-t border-gray-100 md:hidden">
                {d.recentOrders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-start justify-between gap-3 px-5 py-3 text-sm transition-colors hover:bg-gray-50/70">
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{formatOrderNumber(o.orderNumber)}</p>
                      <p className="truncate text-gray-700">{asAddress(o.shippingAddress)?.fullName ?? o.email}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTimeIST(o.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="font-semibold text-heading tabular-nums">{formatPrice(o.total)}</span>
                      <StatusPill tone={orderStatusInfo[o.status].tone} label={orderStatusInfo[o.status].label} />
                      <StatusPill
                        tone={paymentStatusInfo[o.paymentStatus].tone}
                        label={o.paymentMethod === "COD" ? `COD · ${paymentStatusInfo[o.paymentStatus].label}` : paymentStatusInfo[o.paymentStatus].label}
                      />
                    </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>

        <Panel i={8}>
          <PanelHeader title="Top products" description="By revenue, last 30 days" />
          <div className="px-5 pb-5">
            {d.topProducts.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">No sales in the last 30 days.</p>
            ) : (
              <ol className="space-y-1">
                {d.topProducts.map((t, i) => {
                  const share = d.topProducts[0].revenue > 0 ? (t.revenue / d.topProducts[0].revenue) * 100 : 0;
                  return (
                    <li key={t.product!.id} className="-mx-2">
                      <Link href={`/admin/products/${t.product!.id}/edit`} className="group block rounded-lg px-2 py-2 transition-colors hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                            i === 0 ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-500",
                          )}
                        >
                          {i + 1}
                        </span>
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                          {t.product!.images[0] && <Image src={t.product!.images[0].url} alt="" fill sizes="40px" className="object-contain p-0.5" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p title={t.product!.title} className="line-clamp-1 text-sm font-medium text-gray-800">
                            {shortenText(t.product!.title)}
                          </p>
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {t.quantity} sold · {t.product!.stock} in stock
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-heading tabular-nums">{formatPrice(t.revenue)}</span>
                      </div>
                      <div className="mt-2 ml-8 h-1 overflow-hidden rounded-full bg-gray-100" aria-hidden>
                        <div className="h-full rounded-full bg-brand/70" style={{ width: `${Math.max(share, 2)}%` }} />
                      </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </Panel>
      </div>

      {/* Stock alerts */}
      <Panel i={9}>
        <PanelHeader
          icon={AlertTriangle}
          title="Stock alerts"
          description={
            <>
              <span className="font-medium text-rose-600">{m.outOfStockProducts} out of stock</span> ·{" "}
              <span className="font-medium text-amber-700">{m.lowStockCount} low</span> (1–{m.lowStockThreshold} left)
            </>
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/admin/export/products?status=needs-restock"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 bg-white text-xs")}
            >
              <Download className="mr-1 size-3.5" /> Restock list (CSV)
            </a>
            <Link href="/admin/products?status=needs-restock" className={cn(buttonVariants({ size: "sm" }), "h-8 text-xs")}>
              View all <ArrowRight className="ml-1 size-3.5" />
            </Link>
          </div>
        </PanelHeader>
        <div className="px-5 pb-5">
          {catalogue.lowStockProducts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-emerald-200 bg-emerald-50/50 py-8 text-center text-xs text-emerald-800">
              <CheckCircle2 className="mx-auto mb-2 size-6 text-emerald-600" />
              All active products have more than {m.lowStockThreshold} units in stock.
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {catalogue.lowStockProducts.map((p) => {
                const out = p.stock <= 0;
                return (
                  <li key={p.id} className="min-w-0">
                    <Link
                    href={`/admin/products/${p.id}/edit`}
                    className={cn(
                      "flex min-w-0 items-center gap-3 rounded-lg border p-3 transition-colors",
                      out ? "border-rose-200 bg-rose-50/40 hover:bg-rose-50" : "border-amber-200/70 bg-amber-50/30 hover:bg-amber-50/70",
                    )}
                  >
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-white">
                      {p.images[0] ? (
                        <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-contain p-0.5" />
                      ) : (
                        <Package className="absolute inset-0 m-auto size-4 text-gray-300" aria-hidden />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p title={p.title} className="truncate text-sm font-medium text-gray-800">
                        {shortenText(p.title)}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {p.brand.name} · {p.category.name}
                      </p>
                      <div className="mt-1">
                        {out ? <StatusPill tone="danger" label="Out of stock" /> : <StatusPill tone="warning" label={`${p.stock} left`} />}
                      </div>
                    </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Panel>

      {/* Catalogue */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-admin-rise style={{ "--rise-i": 10 } as React.CSSProperties}>
        <CatalogueLink href="/admin/products" icon={Package} label="Products" value={m.totalProducts} />
        <CatalogueLink href="/admin/products?status=active" icon={BadgeCheck} label="Active" value={m.activeProducts} accent />
        <CatalogueLink href="/admin/catalogue?tab=brands" icon={Tags} label="Brands" value={m.totalBrands} />
        <CatalogueLink href="/admin/catalogue?tab=categories" icon={Layers} label="Categories" value={m.totalCategories} />
      </div>
    </div>
  );
}

// Autumn palette for the "Needs attention" tiles: golds, oranges and browns around WMart orange.
const toneBar = {
  gold: "bg-[#d99a1e]", // harvest gold
  rust: "bg-[#a8441c]", // rust
  pumpkin: "bg-brand", // WMart orange #C94D00
  terracotta: "bg-[#e07b39]", // terracotta
  cinnamon: "bg-[#8b5a2b]", // cinnamon brown
  chocolate: "bg-[#5c3a21]", // dark chocolate
} as const;
const toneIcon = {
  gold: "bg-[#d99a1e]/12 text-[#a8700c]",
  rust: "bg-[#a8441c]/10 text-[#a8441c]",
  pumpkin: "bg-brand/10 text-brand",
  terracotta: "bg-[#e07b39]/12 text-[#c45f1f]",
  cinnamon: "bg-[#8b5a2b]/10 text-[#8b5a2b]",
  chocolate: "bg-[#5c3a21]/10 text-[#5c3a21]",
} as const;

function CatalogueLink({ href, icon: Icon, label, value, accent }: { href: string; icon: LucideIcon; label: string; value: number; accent?: boolean }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:border-brand/30 hover:bg-brand/5"
    >
      <span className={cn("flex size-8 items-center justify-center rounded-lg", accent ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500")}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted-foreground">{label}</span>
        <span className="block text-base font-semibold text-heading tabular-nums">{value}</span>
      </span>
      <ArrowRight className="size-4 text-gray-300 transition-colors group-hover:text-brand" aria-hidden />
    </Link>
  );
}

/** Tiny trend line for a stat card (decorative; the numbers are in the card's text). */
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2 || values.every((v) => v === 0)) return null;
  const max = Math.max(...values);
  const w = 96;
  const h = 32;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * w).toFixed(1)},${(h - 2 - (v / max) * (h - 4)).toFixed(1)}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="admin-reveal h-8 w-24 overflow-visible" aria-hidden>
      <polyline points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill="var(--chart-1)" fillOpacity="0.08" stroke="none" />
      <polyline points={pts.join(" ")} fill="none" stroke="var(--chart-1)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function StatCard({
  i,
  title,
  icon: Icon,
  value,
  price,
  empty,
  sub,
  change,
  changeLabel,
  spark,
}: {
  i: number;
  title: string;
  icon: LucideIcon;
  value: number;
  price?: boolean;
  empty?: boolean;
  sub: string;
  change?: number | null;
  changeLabel?: string;
  spark?: number[];
}) {
  const up = (change ?? 0) >= 0;
  return (
    <Panel i={i} className="p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-[1.75rem] leading-none font-semibold tracking-tight text-heading">
          {empty ? "—" : <CountUp value={value} kind={price ? "price" : "number"} />}
        </p>
        {spark && <Sparkline values={spark} />}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {change !== undefined && change !== null && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums",
              up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
            )}
            title={changeLabel}
          >
            {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {up ? "+" : ""}
            {change}%
          </span>
        )}
        {change !== undefined && change !== null && <span className="text-muted-foreground">{changeLabel}</span>}
      </div>
      <p className="mt-1.5 truncate text-xs text-muted-foreground" title={sub}>
        {sub}
      </p>
    </Panel>
  );
}

function DashboardSkeleton() {
  const card = "rounded-xl border border-gray-200/80 bg-white";
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={cn(card, "space-y-3 p-5")}>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={cn(card, "space-y-3 p-4")}>
            <Skeleton className="size-8 rounded-lg" />
            <Skeleton className="h-6 w-10" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className={cn(card, "space-y-4 p-5 lg:col-span-2")}>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-60 w-full" />
        </div>
        <div className={cn(card, "flex flex-col items-center gap-4 p-5")}>
          <Skeleton className="h-5 w-32 self-start" />
          <Skeleton className="size-44 rounded-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className={cn(card, "space-y-3 p-5 lg:col-span-2")}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
        <div className={cn(card, "space-y-3 p-5")}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
