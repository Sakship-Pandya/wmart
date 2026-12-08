import { CouponForm } from "@/components/admin/coupons/coupon-form";
import { BackLink } from "@/components/ui/back-link";

export const metadata = { title: "Add coupon | WMart Admin" };

export default function NewCouponPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <BackLink href="/admin/coupons">Coupons</BackLink>
        <h1 className="text-3xl font-bold tracking-tight">Add coupon</h1>
      </div>
      <CouponForm />
    </div>
  );
}
