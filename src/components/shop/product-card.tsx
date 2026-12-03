import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { discountPercent, formatPrice } from "@/lib/format";
import { business } from "@/lib/site";
import { cn } from "@/lib/utils";
import { stockLabel } from "@/lib/stock-label";
import { CardAddToCart, QuickView, type CardActionProduct } from "./product-card-actions";

// Product card: a grid tile – soft grey card, the photo on a white panel with labels,
// then brand, title, price (with M.R.P. and % off), stock, warranty and Add To Cart.
export function ProductCard({
  product: { description: _description, ...product },
  eager = false,
}: {
  product: CardActionProduct & { category?: { name: string }; description?: string | null };
  /** Load the image straight away (first row on the page, usually the largest image on screen). */
  eager?: boolean;
}) {
  // `description` is dropped from `product` so the full text isn't sent to the browser with the buttons.
  void _description;
  const image = product.images[0];
  const off = discountPercent(product.mrp, product.price);
  const href = `/p/${product.slug}`;
  const inStock = product.stock > 0;
  const stock = stockLabel(product.stock);
  const lowStock = stock.tone === "low";
  const warrantyMonths = product.isOriginal ? business.warrantyMonthsOriginal : business.warrantyMonthsCompatible;
  const WarrantyIcon = product.isOriginal ? BadgeCheck : ShieldCheck;

  return (
    // The whole card opens the product page: the title link stretches over it (after:absolute after:inset-0).
    // The quick-view eye and Add To Cart sit above it (z-10) and keep their own actions.
    <article className="group relative flex h-full cursor-pointer flex-col rounded-2xl bg-muted/70 p-2.5 transition duration-300 hover:bg-muted hover:shadow-md sm:p-3">
      {/* Photo */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-background">
        {image && (
          <Image
            src={image.url}
            alt=""
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1280px) 240px, (min-width: 768px) 30vw, 50vw"
            className="object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-5"
          />
        )}
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
          {off > 0 && (
            <span className="rounded-md bg-sale-badge px-1.5 py-0.5 text-[10px] font-bold text-background sm:text-[11px]">Price drop</span>
          )}
          {product.isOriginal && (
            <span className="rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-foreground">
              Original
            </span>
          )}
        </div>
        <QuickView
          product={product}
          className="absolute top-2 right-2 z-10 size-8 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        />
        {!inStock && (
          <span className="pointer-events-none absolute inset-x-2 bottom-2 rounded-lg bg-background/90 py-1 text-center text-xs font-semibold text-muted-foreground">
            Out of stock
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-3">
        <p className="truncate text-[11px] font-medium text-muted-foreground">{product.brand.name}</p>

        <Link
          href={href}
          className="line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-tight text-heading outline-none group-hover:text-brand after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand/60"
        >
          {product.title}
        </Link>

        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className={cn("text-base font-bold sm:text-lg", off > 0 ? "text-sale" : "text-heading")}>{formatPrice(product.price)}</span>
          {off > 0 && (
            <>
              <span className="text-xs text-muted-foreground line-through">{formatPrice(product.mrp)}</span>
              <span className="rounded-md bg-sale/10 px-1.5 py-0.5 text-[11px] font-bold text-sale">-{off}%</span>
            </>
          )}
        </div>

        {inStock && (
          <p className="flex items-center gap-1.5 text-xs font-medium">
            <span aria-hidden className={cn("size-2 rounded-full", lowStock ? "bg-brand" : "bg-success")} />
            <span className={lowStock ? "text-brand" : "text-success"}>{lowStock ? stock.text : "In stock"}</span>
          </p>
        )}

        <p className="inline-flex w-fit items-center gap-1 rounded-md bg-background px-2 py-1 text-[11px] text-muted-foreground">
          <WarrantyIcon className="size-3.5 shrink-0 text-brand" aria-hidden />
          {warrantyMonths} months warranty
        </p>

        {/* mt-auto keeps the buttons in one line across a row; z-10 lifts it above the card-wide link. */}
        <div className="relative z-10 mt-auto pt-2">
          <CardAddToCart product={product} />
        </div>
      </div>
    </article>
  );
}
