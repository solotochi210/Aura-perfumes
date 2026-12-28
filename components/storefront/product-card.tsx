import Link from "next/link";
import { STOCK_LABELS, type StockStatus } from "@/lib/constants";
import type { PublicProduct } from "@/lib/catalog";
import { saleInfo } from "@/lib/pricing";
import { ProductMedia } from "@/components/storefront/product-media";
import { ProductPrice } from "@/components/storefront/product-price";
import { PurchaseButtons } from "@/components/storefront/purchase-buttons";
import { WishlistButton } from "@/components/storefront/wishlist-button";

export function ProductCard({
  product,
  preload = false,
  sizes = "(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 48vw",
}: {
  product: PublicProduct;
  preload?: boolean;
  sizes?: string;
}) {
  const alt = `${product.name} perfume${product.sizeMl > 0 ? `, ${product.sizeMl}ml` : ""}`;
  const status = product.stockStatus as StockStatus;
  const sale = saleInfo(product.price, product.compareAtPrice);

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl bg-paper shadow-soft transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lift">
      <div className="blush-wash relative aspect-[4/5] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="absolute inset-0" prefetch={false} tabIndex={-1} aria-hidden>
          <ProductMedia src={product.images[0] ?? null} alt={alt} preload={preload} sizes={sizes} zoom />
        </Link>
        {sale ? (
          <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-primary px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
            Sale
          </span>
        ) : status !== "IN_STOCK" ? (
          <span className="pointer-events-none absolute top-2 left-2 max-w-[calc(100%-4rem)] rounded-full bg-paper/95 px-2 py-1 text-[10px] uppercase tracking-[0.04em] text-ink-soft sm:px-2.5 sm:tracking-[0.12em]">
            {STOCK_LABELS[status]}
          </span>
        ) : null}
        <WishlistButton productId={product.id} name={product.name} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-muted sm:text-[11px]">
          {product.category}
        </p>
        <h3 className="mt-1 font-serif text-lg leading-tight font-semibold text-balance break-words sm:text-2xl">
          <Link href={`/product/${product.slug}`} className="transition hover:text-brass">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 text-[11px] text-muted sm:text-xs">
          {product.sizeMl > 0 ? `${product.sizeMl}ml · ` : ""}
          {STOCK_LABELS[status]}
        </p>
        <ProductPrice
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="mt-2 text-sm font-semibold text-ink sm:text-base"
        />
        <div className="mt-auto pt-4">
          <PurchaseButtons
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              sizeMl: product.sizeMl,
              images: product.images,
              stockStatus: status,
            }}
          />
        </div>
      </div>
    </article>
  );
}
