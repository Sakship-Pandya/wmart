import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { AuthCard } from "@/components/shop/auth/auth-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentCustomer, safeNext, sameSitePath } from "@/lib/customer-session";

export const metadata: Metadata = {
  title: "Log in or register",
  robots: { index: false, follow: true },
};

// Customer login. "Register" under the Log In button switches the card to the register form.
// ?next=/checkout sends the customer back there after logging in; already signed-in customers go straight on.
// ?reason=checkout (from the checkout page) adds a note that an account is needed to order.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="space-y-3">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "My account" }]} />
      <h1 className="sr-only">My account</h1>
      <div className="flex justify-center">
        <Suspense fallback={<Skeleton className="h-[460px] w-full max-w-md rounded-3xl" />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { next, reason } = await searchParams;
  // Already signed in (e.g. a "My account" link the browser cached before logging in):
  // go straight to the page that was asked for – including My account itself.
  if (await getCurrentCustomer()) redirect(sameSitePath(next) ?? "/");
  const target = safeNext(next, "/");
  const card = <AuthCard next={target === "/" ? undefined : target} />;
  if (reason !== "checkout") return card;
  // Sent here from checkout: say why, so shoppers know their cart is waiting.
  return (
    <div className="w-full max-w-md space-y-4">
      <p role="status" className="flex items-start gap-3 rounded-2xl border border-brand/30 bg-brand/5 px-4 py-3 text-sm text-heading">
        <ShoppingBag className="mt-0.5 size-5 shrink-0 text-brand" />
        <span>
          <span className="block font-semibold">Log in or register to place your order</span>
          <span className="text-muted-foreground">Your cart is saved. You&apos;ll go straight back to checkout afterwards.</span>
        </span>
      </p>
      {card}
    </div>
  );
}
