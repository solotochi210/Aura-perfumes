import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { PublicProduct } from "@/lib/catalog";
import { ProductMedia } from "@/components/storefront/product-media";
import { ProductPrice } from "@/components/storefront/product-price";
import { PurchaseButtons } from "@/components/storefront/purchase-buttons";
import { shell } from "@/components/storefront/section-heading";
import { WishlistButton } from "@/components/storefront/wishlist-button";

export function ScentOfTheDay({ product }: { product: PublicProduct }) {
  const description = product.description.replace(/\s+/g, " ").trim();
  const showDescription = description.length > 40 && description.toLowerCase() !== product.name.toLowerCase();

  return (
    <section aria-labelledby="home-scent-of-day" className={`${shell} reveal pt-14 sm:pt-20`}>
      <div className="blush-wash grid items-center gap-6 overflow-hidden rounded-[2rem] border border-gold/40 p-3 shadow-soft sm:p-5 md:grid-cols-2 md:gap-10 lg:p-8">
        <Link
          href={`/product/${product.slug}`}
          tabIndex={-1}
          aria-hidden
          prefetch={false}
          className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-blush shadow-soft"
        >
          <ProductMedia
            src={product.images[0] ?? null}
            alt={`${product.name} perfume`}
            sizes="(min-width: 768px) 45vw, 92vw"
            zoom
          />
        </Link>
        <div className="px-2 pb-4 sm:px-4 md:pb-0 lg:pr-10">
          <h2
            id="home-scent-of-day"
            className="inline-flex items-center gap-2 rounded-full bg-plum px-5 py-2 font-serif text-2xl font-semibold text-ivory"
          >
            <Sparkles className="h-5 w-5 text-gold" aria-hidden />
            Scent of the Day
          </h2>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-brass-deep">{product.category}</p>
          <h3 className="mt-2 font-serif text-4xl leading-[1.05] font-semibold text-balance break-words sm:text-5xl">
            <Link href={`/product/${product.slug}`} className="transition hover:text-brass">
              {product.name}
            </Link>
          </h3>
          <span className="mt-5 block h-0.5 w-16 rounded-full bg-gold" aria-hidden />
          {showDescription ? (
            <p className="mt-5 line-clamp-4 text-sm leading-7 text-ink-soft sm:text-base">{description}</p>
          ) : null}
          <p className="mt-4 text-sm text-muted">
            {[product.sizeMl > 0 ? `${product.sizeMl}ml` : "", product.scentFamily].filter(Boolean).join(" · ")}
          </p>
          <ProductPrice
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="mt-3 text-2xl font-semibold text-ink"
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <PurchaseButtons
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                sizeMl: product.sizeMl,
                images: product.images,
                stockStatus: product.stockStatus,
              }}
              className="h-12"
            />
            <Link
              href={`/product/${product.slug}`}
              className="inline-flex h-12 items-center justify-center rounded-full border border-plum px-6 text-sm font-medium text-plum transition hover:bg-plum hover:text-ivory"
            >
              View perfume
            </Link>
            <WishlistButton productId={product.id} name={product.name} variant="full" className="sm:col-span-2" />
          </div>
        </div>
      </div>
    </section>
  );
}
