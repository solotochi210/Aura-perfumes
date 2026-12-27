import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Headphones, ShieldCheck, Truck } from "lucide-react";
import { BrandBar } from "@/components/storefront/brand-bar";
import { ProductCard } from "@/components/storefront/product-card";
import { listCategories, listNewArrivals } from "@/lib/catalog";
import { getPublicSettings } from "@/lib/settings";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "Aurane",
  },
  description: "Giving you compliments in a bottle. Original perfumes delivered across Nigeria.",
  alternates: { canonical: getSiteUrl() },
};

const shell = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";
const heroImage =
  "https://dodptt9f4zk9h.cloudfront.net/stores/294798/media/2999f189b913447a47915d53100ff75564fa0a2d.jpeg";

export default async function HomePage() {
  const [arrivals, brands, settings] = await Promise.all([
    listNewArrivals(),
    listCategories(),
    getPublicSettings(),
  ]);

  return (
    <>
      <section>
        <Image
          src={heroImage}
          alt="Aurane perfume bottles arranged for the collection"
          width={1640}
          height={430}
          preload
          fetchPriority="high"
          quality={75}
          sizes="100vw"
          className="h-auto w-full"
        />
        <div className={`${shell} py-12 sm:py-16 lg:py-20`}>
          <p className="text-xs uppercase tracking-[0.28em] text-brass">Lagos · Benin City</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-[0.95] sm:text-7xl lg:text-8xl">
            Giving you compliments in a bottle
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-ink-soft">
            Original perfumes from {settings.businessName}, ready to shop with delivery across Nigeria.
          </p>
          <div className="mt-8">
            <Link href="/shop" className="inline-flex h-12 items-center justify-center bg-ink px-8 text-sm text-cream">
              Shop
            </Link>
          </div>
        </div>
      </section>

      <section className={`${shell} pb-16 sm:pb-20`}>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-brass">Just in</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">New arrivals</h2>
          </div>
          <Link href="/shop" className="inline-flex h-11 shrink-0 items-center text-xs uppercase tracking-[0.18em] text-brass">
            View all
          </Link>
        </div>
        {arrivals.length === 0 ? (
          <p className="border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
            New bottles will appear here as they arrive.
          </p>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {arrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
              />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-line bg-paper">
        <div className={`${shell} py-14 sm:py-16`}>
          <p className="text-xs uppercase tracking-[0.22em] text-brass">Houses</p>
          <h2 className="mt-3 font-serif text-4xl">Brands</h2>
          <div className="mt-8">
            <BrandBar brands={brands} />
          </div>
          <Link href="/brands" className="mt-8 inline-flex h-11 items-center text-xs uppercase tracking-[0.18em] text-brass">
            See every brand
          </Link>
        </div>
      </section>

      <section className={`${shell} grid gap-6 py-16 sm:py-20 md:grid-cols-3`}>
        <div className="border border-line bg-paper p-6">
          <ShieldCheck className="h-5 w-5 text-brass" aria-hidden />
          <h2 className="mt-4 font-serif text-2xl">Authenticity</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Every bottle is sold as original. Scan the barcode on your perfume to confirm it is authentic.
          </p>
        </div>
        <div className="border border-line bg-paper p-6">
          <Truck className="h-5 w-5 text-brass" aria-hidden />
          <h2 className="mt-4 font-serif text-2xl">Delivery</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Orders are processed after payment is verified. Estimated delivery is 1 to 3 business days in Lagos
            and Benin City, and 2 to 7 business days elsewhere in Nigeria.
          </p>
        </div>
        <div className="border border-line bg-paper p-6">
          <Headphones className="h-5 w-5 text-brass" aria-hidden />
          <h2 className="mt-4 font-serif text-2xl">Support</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Questions about a fragrance or an existing order? Write to us on the contact page or WhatsApp for
            support.
          </p>
          <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center text-sm text-brass">
            Contact
          </Link>
        </div>
      </section>
    </>
  );
}
