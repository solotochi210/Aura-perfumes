import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Headphones, ShieldCheck, Truck } from "lucide-react";
import { HeroSlider } from "@/components/storefront/hero-slider";
import { LazyNewsletterForm } from "@/components/storefront/lazy-newsletter-form";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductMedia } from "@/components/storefront/product-media";
import { SectionHeading, shell } from "@/components/storefront/section-heading";
import { getCatalogFacets, listBestsellers, listNewArrivals, type PublicProduct } from "@/lib/catalog";
import { GENDER_LABELS } from "@/lib/constants";
import { CONTACT } from "@/lib/contact";
import { getPublicSettings } from "@/lib/settings";
import { listGalleryPhotos, listHeroSlides } from "@/lib/storefront";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 300;

const homeTitle = "Aurane | Original Perfumes in Lagos and Benin City";
const homeDescription =
  "Giving you compliments in a bottle. Shop original perfumes from Aurane, delivered across Nigeria.";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: getSiteUrl() },
  openGraph: {
    type: "website",
    siteName: "Aurane",
    locale: "en_NG",
    title: homeTitle,
    description: homeDescription,
    url: getSiteUrl(),
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Aurane" }],
  },
};

const fallbackHero =
  "https://dodptt9f4zk9h.cloudfront.net/stores/294798/media/2999f189b913447a47915d53100ff75564fa0a2d.jpeg";

function ProductGrid({ products }: { products: PublicProduct[] }) {
  return (
    <div className="grid grid-cols-2 items-stretch gap-x-3 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw"
        />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [slides, bestsellers, arrivals, facets, gallery, settings] = await Promise.all([
    listHeroSlides(),
    listBestsellers(8),
    listNewArrivals(8),
    getCatalogFacets(),
    listGalleryPhotos(),
    getPublicSettings(),
  ]);

  const collections = [
    ...facets.genders.map((facet) => ({
      href: `/collections/${facet.value.toLowerCase()}`,
      label: GENDER_LABELS[facet.value],
      detail: `${facet.count} ${facet.count === 1 ? "perfume" : "perfumes"}`,
      image: facet.image,
    })),
    ...facets.scents.slice(0, 6).map((facet) => ({
      href: `/shop?scent=${encodeURIComponent(facet.value)}`,
      label: facet.value,
      detail: `${facet.count} ${facet.count === 1 ? "perfume" : "perfumes"}`,
      image: facet.image,
    })),
    ...(facets.sale
      ? [
          {
            href: "/shop?sale=1",
            label: "Offers",
            detail: `${facets.sale.count} on sale`,
            image: facets.sale.image,
          },
        ]
      : []),
    ...(arrivals.length > 0
      ? [{ href: "/new-arrivals", label: "New Arrivals", detail: "Just in", image: arrivals[0].images[0] ?? null }]
      : []),
    ...(bestsellers.length > 0
      ? [
          {
            href: "/bestsellers",
            label: "Bestsellers",
            detail: "Most ordered",
            image: bestsellers[0].images[0] ?? null,
          },
        ]
      : []),
    ...(slides.length > 0
      ? [{ href: "/shop", label: "All Perfumes", detail: "The full collection", image: slides[0].images[0] ?? null }]
      : []),
  ];

  const featuredBrands = [...facets.brands]
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    .slice(0, 8);

  return (
    <>
      <h1 className="sr-only">
        {settings.businessName}: {settings.tagline}
      </h1>
      {slides.length > 0 ? (
        <HeroSlider
          slides={slides.map((slide) => ({
            id: slide.id,
            name: slide.name,
            price: slide.price,
            compareAtPrice: slide.compareAtPrice,
            stockStatus: slide.stockStatus,
            images: slide.images.slice(0, 1),
            category: slide.category,
            slug: slide.slug,
            sizeMl: slide.sizeMl,
          }))}
        />
      ) : (
        <section>
          <Image
            src={fallbackHero}
            alt="Aurane perfume bottles arranged for the collection"
            width={1640}
            height={430}
            preload
            fetchPriority="high"
            quality={75}
            sizes="100vw"
            className="h-auto w-full"
          />
          <div className={`${shell} py-12`}>
            <p className="font-serif text-5xl sm:text-7xl">{settings.tagline}</p>
            <Link href="/shop" className="mt-8 inline-flex h-12 items-center bg-brass px-8 text-sm text-cream">
              Shop now
            </Link>
          </div>
        </section>
      )}

      {bestsellers.length > 0 ? (
        <section aria-labelledby="home-bestsellers" className={`${shell} reveal pt-16 sm:pt-24`}>
          <SectionHeading id="home-bestsellers" kicker="Most loved" title="Bestsellers" href="/bestsellers" />
          <ProductGrid products={bestsellers} />
        </section>
      ) : null}

      <section aria-labelledby="home-arrivals" className={`${shell} reveal py-16 sm:py-24`}>
        <SectionHeading id="home-arrivals" kicker="Just in" title="New Arrivals" href="/new-arrivals" />
        {arrivals.length === 0 ? (
          <p className="border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
            New bottles will appear here as they arrive.
          </p>
        ) : (
          <ProductGrid products={arrivals} />
        )}
      </section>

      {collections.length > 0 ? (
        <section aria-labelledby="home-collections" className="border-y border-line bg-paper">
          <div className={`${shell} reveal py-16 sm:py-24`}>
            <SectionHeading id="home-collections" kicker="Explore" title="Shop by Collection" />
            <ul
              className={`grid grid-cols-2 gap-3 sm:gap-5 ${
                collections.length === 3 ? "md:grid-cols-3" : collections.length === 2 ? "" : "lg:grid-cols-4"
              }`}
            >
              {collections.map((collection) => (
                <li key={collection.href}>
                  <Link
                    href={collection.href}
                    className="group relative block aspect-[3/4] overflow-hidden border border-line bg-cream-deep transition hover:border-brass/60"
                  >
                    <ProductMedia
                      src={collection.image}
                      alt=""
                      sizes="(min-width: 1024px) 24vw, 48vw"
                      zoom
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-cream via-cream/40 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-brass">{collection.detail}</span>
                      <span className="mt-1 flex items-center justify-between gap-2 font-serif text-2xl leading-tight sm:text-3xl">
                        {collection.label}
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-brass transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {featuredBrands.length > 0 ? (
        <section aria-labelledby="home-brands" className={`${shell} reveal py-16 sm:py-24`}>
          <SectionHeading id="home-brands" kicker="Houses" title="Featured Brands" href="/brands" linkLabel="All brands" />
          <ul className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
            {featuredBrands.map((brand) => (
              <li key={brand.value} className="bg-cream">
                <Link
                  href={`/shop?category=${encodeURIComponent(brand.value)}`}
                  className="group flex h-full min-h-32 flex-col items-center justify-center px-3 py-8 text-center transition duration-300 hover:bg-paper"
                >
                  <span className="font-serif text-2xl leading-tight transition group-hover:text-brass sm:text-3xl">
                    {brand.value}
                  </span>
                  <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-muted">
                    {brand.count} {brand.count === 1 ? "perfume" : "perfumes"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="home-why" className="border-y border-line bg-cream-deep">
        <div className={`${shell} reveal py-16 sm:py-24`}>
          <SectionHeading id="home-why" kicker="Our promise" title={`Why ${settings.businessName}`} />
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            <div className="border border-line bg-cream p-7 sm:p-8">
              <ShieldCheck className="h-6 w-6 text-brass" aria-hidden />
              <h3 className="mt-5 font-serif text-3xl">Authenticity</h3>
              <p className="mt-3 text-sm leading-7 text-ink-soft">
                Every bottle is sold as original. Scan the barcode on your perfume to confirm it is authentic.
              </p>
            </div>
            <div className="border border-line bg-cream p-7 sm:p-8">
              <Truck className="h-6 w-6 text-brass" aria-hidden />
              <h3 className="mt-5 font-serif text-3xl">Delivery</h3>
              <p className="mt-3 text-sm leading-7 text-ink-soft">
                Orders are processed after payment is verified. Estimated delivery is 1 to 3 business days in Lagos
                and Benin City, and 2 to 7 business days elsewhere in Nigeria.
              </p>
              <Link href="/delivery" className="mt-3 inline-flex min-h-11 items-center text-sm text-brass">
                Delivery details
              </Link>
            </div>
            <div className="border border-line bg-cream p-7 sm:p-8">
              <Headphones className="h-6 w-6 text-brass" aria-hidden />
              <h3 className="mt-5 font-serif text-3xl">Support</h3>
              <p className="mt-3 text-sm leading-7 text-ink-soft">
                Questions about a fragrance or an existing order? Write to us on the contact page or WhatsApp for
                support.
              </p>
              <Link href="/contact" className="mt-3 inline-flex min-h-11 items-center text-sm text-brass">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-newsletter" className={`${shell} reveal py-16 sm:py-24`}>
        <div className="grid gap-8 border border-brass/25 bg-[radial-gradient(ellipse_at_top_left,#221c13,#141210_70%)] p-6 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-14">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-brass">Newsletter</p>
            <h2 id="home-newsletter" className="mt-3 font-serif text-4xl leading-none sm:text-5xl">
              Stay in the know
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-ink-soft">
              Hear about new arrivals and offers from {settings.businessName}.
            </p>
          </div>
          <LazyNewsletterForm />
        </div>
      </section>

      {gallery.length > 0 ? (
        <section aria-labelledby="home-gallery" className={`${shell} reveal pb-16 sm:pb-24`}>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-brass">Instagram</p>
              <h2 id="home-gallery" className="mt-3 font-serif text-4xl leading-none sm:text-5xl">
                {CONTACT.instagramHandle}
              </h2>
            </div>
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center border-b border-brass/50 text-[11px] uppercase tracking-[0.18em] text-brass"
            >
              Follow us
            </a>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {gallery.map((photo, index) => (
              <li key={`${photo}-${index}`}>
                <a
                  href={CONTACT.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-square overflow-hidden bg-cream-deep"
                >
                  <ProductMedia
                    src={photo}
                    alt={`${settings.businessName} on Instagram, photo ${index + 1}`}
                    sizes="(min-width: 640px) 25vw, 50vw"
                    zoom
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
