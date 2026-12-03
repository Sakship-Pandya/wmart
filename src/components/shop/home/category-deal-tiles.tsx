import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/shop/reveal";
import { formatPrice } from "@/lib/format";
import type { CategoryTile } from "@/server/queries/products";

// Soft background tints, one per tile in turn, so the row doesn't look like one flat block.
const tints = ["bg-brand/8", "bg-primary/8", "bg-star/12", "bg-success/8", "bg-muted"];

/**
 * Home page "Deals by category": one tile per category with its biggest real discount
 * (or its lowest price when nothing is discounted), how many products it has and a
 * product photo. Each tile opens the category, sorted by discount when it has deals.
 */
export function CategoryDealTiles({ tiles }: { tiles: CategoryTile[] }) {
  if (tiles.length === 0) return null;
  return (
    <section aria-labelledby="category-deals" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="category-deals" className="text-2xl font-bold">
            Deals by category
          </h2>
          <p className="text-sm text-muted-foreground">Genuine and tested parts, with free shipping on every order.</p>
        </div>
        <Link href="/shop?sort=discount" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          All deals <ArrowRight className="size-4" />
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t, i) => (
          <Reveal as="li" key={t.slug} entrance index={i}>
            <Link
              href={t.maxDiscount > 0 ? `/c/${t.slug}?sort=discount` : `/c/${t.slug}`}
              className={`group relative flex h-full flex-col overflow-hidden rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5 ${tints[i % tints.length]}`}
            >
              {/* Headline: the deal, or the starting price. */}
              <p className="text-heading">
                {t.maxDiscount > 0 ? (
                  <>
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Up to</span>
                    <span className="block text-3xl font-extrabold leading-none text-brand sm:text-4xl">
                      {t.maxDiscount}
                      <span className="text-lg sm:text-xl">% off</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">From</span>
                    <span className="block text-2xl font-extrabold leading-none text-brand sm:text-3xl">{formatPrice(t.fromPrice)}</span>
                  </>
                )}
              </p>

              <div className="relative my-3 h-28 shrink-0 sm:h-36">
                {t.image && (
                  <Image
                    src={t.image.url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 220px, (min-width: 768px) 30vw, 45vw"
                    className="object-contain mix-blend-multiply transition duration-500 group-hover:scale-110"
                  />
                )}
              </div>

              <div>
                <h3 className="line-clamp-2 font-bold leading-snug text-heading group-hover:text-brand">{t.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {t.count} {t.count === 1 ? "product" : "products"}
                  {t.maxDiscount > 0 && <> · from {formatPrice(t.fromPrice)}</>}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-heading underline-offset-4 group-hover:text-brand group-hover:underline">
                  Shop now <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
