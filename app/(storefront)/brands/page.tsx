import type { Metadata } from "next";
import Link from "next/link";
import { getCatalogFacets, type CollectionFacet } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Perfume brands A to Z",
  description: "Browse every perfume house in the Aurane collection, listed from A to Z.",
  path: "/brands",
});

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function letterOf(brand: string) {
  const first = brand.trim().normalize("NFKD").charAt(0).toUpperCase();
  return alphabet.includes(first) ? first : "#";
}

export default async function BrandsPage() {
  const { brands } = await getCatalogFacets();
  const groups = new Map<string, CollectionFacet[]>();
  for (const brand of brands) {
    const letter = letterOf(brand.value);
    groups.set(letter, [...(groups.get(letter) ?? []), brand]);
  }
  const letters = [...alphabet, "#"].filter((letter) => groups.has(letter));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Houses</p>
      <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Brands A to Z</h1>
      <p className="mt-5 max-w-xl text-sm leading-7 text-ink-soft">
        Every perfume house currently in the collection, in alphabetical order.
      </p>
      {brands.length === 0 ? (
        <p className="mt-12 border border-line px-6 py-16 text-center text-sm text-muted rounded-3xl bg-paper shadow-soft">
          Brands will appear here when products are listed.
        </p>
      ) : (
        <>
          <nav aria-label="Jump to letter" className="panel mt-10 flex flex-wrap gap-1 p-3">
            {alphabet.map((letter) =>
              groups.has(letter) ? (
                <a
                  key={letter}
                  href={`#brand-${letter}`}
                  className="inline-flex h-10 w-9 items-center justify-center rounded-full font-serif text-xl font-semibold text-plum transition hover:bg-primary hover:text-white"
                >
                  {letter}
                </a>
              ) : (
                <span key={letter} aria-hidden className="inline-flex h-10 w-9 items-center justify-center font-serif text-xl text-muted/40">
                  {letter}
                </span>
              ),
            )}
          </nav>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {letters.map((letter) => (
              <section key={letter} id={`brand-${letter}`} className="panel scroll-mt-48 p-6">
                <h2 className="border-b border-gold/50 pb-2 font-serif text-4xl font-semibold text-plum">{letter}</h2>
                <ul className="mt-3">
                  {groups.get(letter)?.map((brand) => (
                    <li key={brand.value}>
                      <Link
                        href={`/shop?category=${encodeURIComponent(brand.value)}`}
                        className="flex min-h-11 items-center justify-between gap-3 text-sm text-ink-soft transition hover:text-brass"
                      >
                        <span>{brand.value}</span>
                        <span className="text-xs text-muted">{brand.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
