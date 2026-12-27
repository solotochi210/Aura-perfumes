import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT } from "@/lib/contact";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description: "Aurane sells original perfumes from Lagos and Benin City, with delivery across Nigeria.",
  alternates: { canonical: `${getSiteUrl()}/about` },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
      <p className="text-xs uppercase tracking-[0.28em] text-brass">The house</p>
      <h1 className="mt-3 font-serif text-5xl sm:text-6xl">About</h1>
      <p className="mt-6 text-base leading-8 text-ink-soft">
        Aurane sells original perfumes. Our tagline is Giving you compliments in a bottle. We serve customers
        from Lagos and Benin City, and we deliver across Nigeria.
      </p>
      <div className="mt-10 space-y-8 text-sm leading-7 text-ink-soft">
        <section>
          <h2 className="font-serif text-3xl text-ink">Authenticity</h2>
          <p className="mt-3">
            Every bottle in the shop is sold as original. Scan the barcode on your perfume to confirm it is
            authentic.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-3xl text-ink">How to order</h2>
          <p className="mt-3">
            Add perfumes to your cart, enter delivery details, then pay with Paystack or by bank transfer.
            WhatsApp is for customer support, not for placing orders.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-3xl text-ink">Where we are</h2>
          <p className="mt-3">{CONTACT.lagos}</p>
          <p>Benin City: {CONTACT.benin}</p>
        </section>
      </div>
      <Link href="/shop" className="mt-12 inline-flex h-12 items-center bg-ink px-6 text-sm text-cream">
        Shop
      </Link>
    </article>
  );
}
