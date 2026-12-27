import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandBar } from "@/components/storefront/brand-bar";
import { ProductCard } from "@/components/storefront/product-card";
import { ShopControls } from "@/components/storefront/shop-controls";
import { searchProducts } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/utils";
import { shopQuerySchema, type ShopQuery } from "@/lib/validations/order";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse Aurane perfumes, oils, and skin care.",
  alternates: { canonical: `${getSiteUrl()}/shop` },
};

function groupByBrand<T extends { category: string }>(products: T[]) {
  const order: string[] = [];
  const map = new Map<string, T[]>();
  for (const product of products) {
    const existing = map.get(product.category);
    if (existing) existing.push(product);
    else {
      map.set(product.category, [product]);
      order.push(product.category);
    }
  }
  return order.map((brand) => ({ brand, products: map.get(brand) ?? [] }));
}

function clean(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const parsed = shopQuerySchema.safeParse({
    q: clean(params.q),
    category: clean(params.category),
    size: clean(params.size),
    min: clean(params.min),
    max: clean(params.max),
    page: clean(params.page),
    sort: clean(params.sort),
  });
  const query = parsed.success ? parsed.data : {};
  const result = await searchProducts(query);
  const products = result.items;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Collection</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">The shop</h1>
      </header>
      <BrandBar active={query.category} />
      <Suspense fallback={<div className="mt-6 h-28 border border-line bg-paper" />}>
        <ShopControls />
      </Suspense>
      <p className="mt-6 text-xs text-muted">
        {result.totalCount === 0
          ? "No products"
          : `Showing ${(result.page - 1) * 24 + 1}–${Math.min(result.page * 24, result.totalCount)} of ${result.totalCount} products`}
      </p>
      {products.length === 0 ? (
        <div className="py-20">
          <p className="font-serif text-4xl">No perfumes match</p>
          <p className="mt-3 text-sm text-muted">Try another name, family, or price.</p>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {groupByBrand(products).map((group, groupIndex) => (
            <section key={group.brand}>
              <h2 className="font-serif text-3xl sm:text-4xl">{group.brand}</h2>
              <div className="mt-6 grid grid-cols-1 items-stretch gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {group.products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    preload={groupIndex === 0 && index === 0}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      {result.pageCount > 1 ? (
        <nav aria-label="Shop pages" className="mt-12 flex items-center justify-center gap-5 text-sm">
          {result.page > 1 ? (
            <Link href={shopPageHref(query, result.page - 1)} className="inline-flex min-h-11 items-center underline">
              Previous
            </Link>
          ) : (
            <span className="text-muted">Previous</span>
          )}
          <span className="text-muted">Page {result.page} of {result.pageCount}</span>
          {result.page < result.pageCount ? (
            <Link href={shopPageHref(query, result.page + 1)} className="inline-flex min-h-11 items-center underline">
              Next
            </Link>
          ) : (
            <span className="text-muted">Next</span>
          )}
        </nav>
      ) : null}
    </div>
  );
}

function shopPageHref(query: ShopQuery, page: number) {
  const params = new URLSearchParams();
  const filters = {
    q: query.q,
    category: query.category,
    size: query.size,
    min: query.min,
    max: query.max,
    sort: query.sort,
  };
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) params.set(key, String(value));
  }
  params.set("page", String(page));
  return `/shop?${params.toString()}`;
}
