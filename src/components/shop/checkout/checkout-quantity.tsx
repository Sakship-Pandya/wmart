"use client";

import { useState, useTransition } from "react";
import { QuantityStepper } from "@/components/shop/cart/quantity-stepper";
import { notifyCartChanged } from "@/components/shop/cart/cart-quantities";
import { updateBuyNowQuantity, updateCartItem } from "@/server/actions/cart";

/**
 * − 1 + counter for a product at checkout. Saved straight away and the totals update by themselves.
 * `source` "cart" changes the cart line; "buy-now" changes only the Buy Now product (the cart isn't touched).
 * It never goes below 1 – products are removed from the cart page (Edit cart).
 */
export function CheckoutQuantity({
  source,
  productId,
  quantity,
  stock,
}: {
  source: "cart" | "buy-now";
  productId: string;
  quantity: number;
  stock: number;
}) {
  const [value, setValue] = useState(quantity);
  const [pending, startTransition] = useTransition();

  function save(next: number) {
    setValue(next);
    const fd = new FormData();
    fd.set("productId", productId);
    fd.set("quantity", String(next));
    startTransition(async () => {
      if (source === "buy-now") {
        await updateBuyNowQuantity(fd);
      } else {
        await updateCartItem(fd);
        notifyCartChanged(); // header cart count
      }
    });
  }

  return (
    <div aria-busy={pending}>
      <QuantityStepper value={value} onChange={save} max={Math.min(stock, 99)} size="sm" disabled={pending} />
    </div>
  );
}
