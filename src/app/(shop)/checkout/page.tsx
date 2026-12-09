import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shop/page-header";
import { CheckoutForm } from "@/components/shop/checkout/checkout-form";
import { OrderSummaryTotals } from "@/components/shop/cart/order-summary";
import { CouponForm } from "@/components/shop/cart/coupon-form";
import { CheckoutQuantity } from "@/components/shop/checkout/checkout-quantity";
import { getCart } from "@/server/queries/cart";
import { getCustomerAddresses } from "@/server/queries/account";
import { getCurrentCustomer } from "@/lib/customer-session";
import { checkoutSourceFrom } from "@/lib/cart-cookie";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

// Checkout: contact, shipping/billing address, PayU or Cash on Delivery, order notes.
// /checkout = the whole cart. /checkout?buy=now = only the product the shopper clicked Buy Now on
// (the cart is left as it is).
export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Checkout"
        crumbs={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
      />
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        <CheckoutContents searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CheckoutContents({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  const source = checkoutSourceFrom((await searchParams).buy);
  const buyNow = source === "buy-now";
  // Orders need an account: signed-out shoppers log in or register first, then come back here
  // (the cart and any Buy Now product are kept in cookies, so nothing is lost on the way).
  const customer = await getCurrentCustomer();
  if (!customer) {
    const back = buyNow ? "/checkout?buy=now" : "/checkout";
    redirect(`/login?reason=checkout&next=${encodeURIComponent(back)}`);
  }
  const [cart, saved] = await Promise.all([getCart(source), getCustomerAddresses(customer.id)]);
  // Start with the customer's email; they can pick any saved address (My account → Addresses).
  const initial = {
    email: customer.email,
    addresses: saved,
    billingId: saved.find((a) => a.type === "BILLING")?.id,
    contact: { fullName: [customer.firstName, customer.lastName].filter(Boolean).join(" "), phone: customer.phone ?? "" },
  };

  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-muted px-6 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-background text-brand">
          <ShoppingCart className="size-7" />
        </span>
        <h2 className="mt-4 text-2xl font-bold">{buyNow ? "Nothing to buy right now" : "Your cart is empty"}</h2>
        <p className="mt-2 max-w-md text-muted-foreground">
          {buyNow ? "Open a product and click Buy Now again." : "Add a product to your cart before checking out."}
        </p>
        <Link href="/" className={cn(buttonVariants(), "mt-6 h-10 rounded-full px-6 text-base font-semibold")}>
          Return to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <CheckoutForm initial={initial} source={source} />

      <aside className="space-y-5 rounded-2xl bg-muted p-6 lg:sticky transition-[top] duration-300 ease-out motion-reduce:transition-none lg:top-[calc(var(--header-h,0px)+1.5rem)]">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Your order</h2>
          {!buyNow && <Link href="/cart" className="text-sm font-medium text-brand">Edit cart</Link>}
        </div>
        <ul className="space-y-3">
          {cart.lines.map((line) => (
            <li key={line.productId} className="flex items-center gap-3.5">
              <div className="relative size-20 shrink-0">
                <div className="relative size-full overflow-hidden rounded-xl border border-border/40 bg-background">
                  {line.image && <Image src={line.image.url} alt={line.image.alt ?? line.title} fill sizes="80px" className="object-contain p-1.5" />}
                </div>
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="line-clamp-3 text-sm font-medium text-heading leading-snug">{line.title}</p>
                <CheckoutQuantity key={line.quantity} source={source} productId={line.productId} quantity={line.quantity} stock={line.stock} />
              </div>
              <p className="shrink-0 text-sm font-semibold text-heading">{formatPrice(line.lineTotal)}</p>
            </li>
          ))}
        </ul>
        {/* Same coupon box as the cart, so Buy Now (which comes straight here) can use a coupon too. */}
        <div className="border-t pt-4">
          <CouponForm applied={cart.coupon} source={source} />
        </div>
        <div className="border-t pt-4">
          <OrderSummaryTotals cart={cart} />
        </div>
      </aside>
    </div>
  );
}
