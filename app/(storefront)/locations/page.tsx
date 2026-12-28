import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { shell } from "@/components/storefront/section-heading";
import { CONTACT } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Locations",
  description: "Find Aurane in Lagos and at 3 Palm Avenue, Newton Street, Ekosodin, Benin City, Edo.",
  path: "/locations",
});

const beninAddress = "3 Palm Avenue, Newton Street, Ekosodin, Benin City, Edo";

export default function LocationsPage() {
  const phone = telHref(CONTACT.phone);
  const whatsapp = whatsappHref(CONTACT.phoneE164, "Hello Aurane, I have a question about your locations.");
  const locations = [
    { city: "Lagos", address: CONTACT.lagos, map: null },
    {
      city: "Benin City",
      address: beninAddress,
      map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(beninAddress)}`,
    },
  ];

  return (
    <div className={`${shell} py-14 sm:py-20`}>
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Find us</p>
        <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Locations</h1>
        <p className="mt-5 text-sm leading-7 text-ink-soft">
          Aurane serves customers from Lagos and Benin City. Contact us before visiting to confirm availability.
        </p>
      </header>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {locations.map((location) => (
          <section key={location.city} className="border border-line bg-paper p-8 sm:p-10 rounded-3xl shadow-soft">
            <MapPin className="h-12 w-12 rounded-full bg-plum p-3 text-gold" aria-hidden />
            <h2 className="mt-5 font-serif text-4xl">{location.city}</h2>
            <address className="mt-3 text-sm leading-7 text-ink-soft not-italic">{location.address}</address>
            {location.map ? (
              <a
                href={location.map}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center text-sm text-brass"
              >
                Open in maps
              </a>
            ) : null}
          </section>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        {phone ? (
          <a href={phone} className="btn-primary inline-flex h-12 items-center px-6 text-xs font-medium uppercase tracking-[0.16em]">
            Call {CONTACT.phone}
          </a>
        ) : null}
        {whatsapp ? (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center border border-plum px-6 text-xs uppercase tracking-[0.16em] rounded-full text-plum transition hover:bg-cream-deep"
          >
            WhatsApp support
          </a>
        ) : null}
        <Link href="/contact" className="inline-flex h-12 items-center border border-line px-6 text-xs uppercase tracking-[0.16em] rounded-full transition hover:bg-cream-deep">
          Contact
        </Link>
      </div>
    </div>
  );
}
