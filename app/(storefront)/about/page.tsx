import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Headphones, MapPin, ShieldCheck, ShoppingBag } from "lucide-react";
import { shell } from "@/components/storefront/section-heading";
import { CONTACT } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description: "Aurane sells original perfumes from Lagos and Benin City, with delivery across Nigeria.",
  path: "/about",
});

const banner =
  "https://dodptt9f4zk9h.cloudfront.net/stores/294798/media/2999f189b913447a47915d53100ff75564fa0a2d.jpeg";

export default function AboutPage() {
  return (
    <article>
      <div className="blush-wash px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <Image
          src={banner}
          alt="Aurane perfume bottles arranged for the collection"
          width={1640}
          height={430}
          preload
          quality={75}
          sizes="100vw"
          className="mx-auto h-auto w-full max-w-[90rem] rounded-[2rem] shadow-soft"
        />
      </div>
      <div className={`${shell} py-14 sm:py-20`}>
        <header className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">About Aurane</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.98] sm:text-7xl">Giving you compliments in a bottle</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-ink-soft">
            Aurane sells original perfumes. We serve customers from Lagos and Benin City, and we deliver across
            Nigeria.
          </p>
        </header>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <section className="border border-line bg-paper p-7 rounded-3xl shadow-soft">
            <ShieldCheck className="h-11 w-11 rounded-full bg-plum p-3 text-gold" aria-hidden />
            <h2 className="mt-4 font-serif text-3xl">Authenticity</h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft">
              Every bottle in the shop is sold as original. Scan the barcode on your perfume to confirm it is
              authentic.
            </p>
          </section>
          <section className="border border-line bg-paper p-7 rounded-3xl shadow-soft">
            <ShoppingBag className="h-11 w-11 rounded-full bg-plum p-3 text-gold" aria-hidden />
            <h2 className="mt-4 font-serif text-3xl">How to order</h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft">
              Add perfumes to your cart, enter delivery details, then pay with Paystack or by bank transfer.
            </p>
          </section>
          <section className="border border-line bg-paper p-7 rounded-3xl shadow-soft">
            <Headphones className="h-11 w-11 rounded-full bg-plum p-3 text-gold" aria-hidden />
            <h2 className="mt-4 font-serif text-3xl">Support</h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft">
              WhatsApp is for customer support, not for placing orders. You can also reach us by email or phone.
            </p>
            <Link href="/contact" className="mt-3 inline-flex min-h-11 items-center text-sm text-brass">
              Contact us
            </Link>
          </section>
          <section className="border border-line bg-paper p-7 rounded-3xl shadow-soft">
            <MapPin className="h-11 w-11 rounded-full bg-plum p-3 text-gold" aria-hidden />
            <h2 className="mt-4 font-serif text-3xl">Where we are</h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft">{CONTACT.lagos}</p>
            <p className="text-sm leading-7 text-ink-soft">Benin City: {CONTACT.benin}</p>
            <Link href="/locations" className="mt-3 inline-flex min-h-11 items-center text-sm text-brass">
              Locations
            </Link>
          </section>
        </div>
        <Link
          href="/shop"
          className="btn-primary mt-12 inline-flex h-12 items-center px-8 text-xs font-medium uppercase tracking-[0.16em]"
        >
          Shop the collection
        </Link>
      </div>
    </article>
  );
}
