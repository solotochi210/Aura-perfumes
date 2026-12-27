import Link from "next/link";
import type { PublicProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/product-card";

export function CollectionView({
  kicker,
  title,
  intro,
  products,
  emptyText,
  moreHref = "/shop",
  moreLabel = "Browse the full shop",
}: {
  kicker: string;
  title: string;
  intro: string;
  products: PublicProduct[];
  emptyText: string;
  moreHref?: string;
  moreLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.28em] text-brass">{kicker}</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-ink-soft">{intro}</p>
      </header>
      {products.length === 0 ? (
        <p className="mt-10 border border-dashed border-line px-6 py-16 text-center text-sm text-muted">{emptyText}</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 items-stretch gap-x-3 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              preload={index === 0}
              sizes="(min-width: 1280px) 300px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw"
            />
          ))}
        </div>
      )}
      <Link
        href={moreHref}
        className="mt-12 inline-flex h-12 items-center border border-brass/50 px-6 text-xs uppercase tracking-[0.16em] transition hover:bg-brass hover:text-cream"
      >
        {moreLabel}
      </Link>
    </div>
  );
}
