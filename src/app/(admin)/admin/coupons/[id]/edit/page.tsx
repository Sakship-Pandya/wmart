import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/admin/shared/status-pill";
import { CouponForm } from "@/components/admin/coupons/coupon-form";
import { getAdminCoupon } from "@/server/queries/admin/coupons";
import { formatPrice } from "@/lib/format";
import { couponState, couponStateInfo, formatDateIST, formatOrderNumber, orderStatusInfo } from "@/lib/orders";

export const metadata = { title: "Edit coupon | WMart Admin" };

export default function EditCouponPage({ params }: PageProps<"/admin/coupons/[id]/edit">) {
  return (
    <Suspense fallback={<Skeleton className="h-[500px] rounded-lg" />}>
      <EditCouponContent params={params} />
    </Suspense>
  );
}

async function EditCouponContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const coupon = await getAdminCoupon(id);
  if (!coupon) notFound();
  const state = couponState(coupon);
  const totalDiscount = coupon.orders.reduce((s, o) => s + o.discount, 0);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <BackLink href="/admin/coupons">Coupons</BackLink>
        <div className="flex items-center gap-3">
          <h1 className="font-mono text-3xl font-bold tracking-tight">{coupon.code}</h1>
          <StatusPill tone={couponStateInfo[state].tone} label={couponStateInfo[state].label} />
        </div>
        <p className="text-sm text-muted-foreground">
          Used {coupon.usedCount} {coupon.usedCount === 1 ? "time" : "times"}
          {coupon.orders.length > 0 && <> · {formatPrice(totalDiscount)} discount given on the orders below</>}
        </p>
      </div>

      <CouponForm initial={coupon} />

      {coupon.orders.length > 0 && (
        <section className="rounded-lg border bg-card p-5">
          <h2 className="mb-3 text-lg font-semibold">
            Recent orders with this coupon{coupon._count.orders > coupon.orders.length && ` (latest ${coupon.orders.length} of ${coupon._count.orders})`}
          </h2>
          <ul className="divide-y text-sm">
            {coupon.orders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="-mx-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md px-2 py-2 transition-colors hover:bg-muted/60">
                <span className="font-semibold">{formatOrderNumber(o.orderNumber)}</span>
                <span className="text-muted-foreground">{formatDateIST(o.createdAt)}</span>
                <span className="text-muted-foreground">{o.email}</span>
                <StatusPill tone={orderStatusInfo[o.status].tone} label={orderStatusInfo[o.status].label} />
                <span className="ml-auto">
                  −{formatPrice(o.discount)} · <span className="font-medium">{formatPrice(o.total)}</span>
                </span>
              </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
