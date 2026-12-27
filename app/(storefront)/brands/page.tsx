import type { Metadata } from "next";
import Link from "next/link";
import { listCategories } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Brands",
  description: "Browse perfume houses currently available in the shop.",
  alternates: { canonical: `${getSiteUrl()}/brands` },
};

export default async function BrandsPage() {
  const brands = await listCategories();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <p className="text-xs uppercase tracking-[0.28em] text-brass">Houses</p>
      <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Brands</h1>
      <p className="mt-5 max-w-xl text-sm leading-7 text-ink-soft">
        Filter the shop by the brands currently in the collection.
      </p>
      {brands.length === 0 ? (
        <p className="mt-12 border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
          Brands will appear here when products are listed.
        </p>
      ) : (
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <li key={brand}>
              <Link
                href={`/shop?category=${encodeURIComponent(brand)}`}
                className="flex min-h-16 items-center border border-line bg-paper px-5 font-serif text-2xl hover:border-brass"
              >
                {brand}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
