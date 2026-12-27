import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Aurane",
  description: "Contact Aurane by email, phone, WhatsApp, Instagram, or TikTok. Find us in Lagos and Benin City.",
  alternates: { canonical: `${getSiteUrl()}/contact` },
};

const cardClass = "flex min-h-40 gap-4 border border-line bg-paper p-6 transition hover:border-brass";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">We are here to help</p>
        <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Contact Aurane</h1>
        <p className="mt-5 text-sm leading-7 text-ink-soft">
          Reach the atelier with questions about fragrances, availability, delivery, or an existing order.
        </p>
      </header>

      <section aria-label="Contact methods" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <a className={cardClass} href="mailto:auraneessence@gmail.com">
          <Mail className="mt-1 h-5 w-5 shrink-0 text-brass-deep" aria-hidden />
          <span>
            <span className="block text-xs uppercase tracking-[0.18em] text-muted">Email</span>
            <span className="mt-3 block font-serif text-xl">auraneessence@gmail.com</span>
          </span>
        </a>
        <a className={cardClass} href="tel:+2348133905244">
          <Phone className="mt-1 h-5 w-5 shrink-0 text-brass-deep" aria-hidden />
          <span>
            <span className="block text-xs uppercase tracking-[0.18em] text-muted">Phone</span>
            <span className="mt-3 block font-serif text-xl">08133905244</span>
            <span className="mt-1 block text-sm text-muted">+234 813 390 5244</span>
          </span>
        </a>
        <a
          className={cardClass}
          href="https://wa.me/2348133905244?text=Hello%20Aurane%2C%20I%20have%20a%20question."
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon />
          <span>
            <span className="block text-xs uppercase tracking-[0.18em] text-muted">WhatsApp contact</span>
            <span className="mt-3 block font-serif text-xl">+234 813 390 5244</span>
            <span className="mt-1 block text-sm text-muted">Questions and customer support</span>
          </span>
        </a>
        <a
          className={cardClass}
          href="https://www.instagram.com/aurane02"
          target="_blank"
          rel="noopener noreferrer"
        >
          <InstagramIcon />
          <span>
            <span className="block text-xs uppercase tracking-[0.18em] text-muted">Instagram</span>
            <span className="mt-3 block font-serif text-xl">@aurane02</span>
          </span>
        </a>
        <a
          className={cardClass}
          href="https://www.tiktok.com/@aurane1"
          target="_blank"
          rel="noopener noreferrer"
        >
          <TikTokIcon />
          <span>
            <span className="block text-xs uppercase tracking-[0.18em] text-muted">TikTok</span>
            <span className="mt-3 block font-serif text-xl">@aurane1</span>
          </span>
        </a>
      </section>

      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Locations</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="border border-line p-6">
            <MapPin className="h-5 w-5 text-brass-deep" aria-hidden />
            <h2 className="mt-4 font-serif text-2xl">Lagos</h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">Lagos, Nigeria</p>
          </div>
          <div className="border border-line p-6">
            <MapPin className="h-5 w-5 text-brass-deep" aria-hidden />
            <h2 className="mt-4 font-serif text-2xl">Benin City</h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              3 Palm Avenue, Newton Street, Ekosodin, Edo.
            </p>
          </div>
        </div>
      </section>
      <Link href="/shop" className="mt-10 inline-flex h-12 items-center border border-ink px-6 text-sm">
        Explore the collection
      </Link>
    </div>
  );
}

function TikTokIcon() {
  return (
    <svg
      aria-label="TikTok"
      role="img"
      viewBox="0 0 24 24"
      className="mt-1 h-5 w-5 shrink-0 fill-current text-brass-deep"
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-label="Instagram"
      role="img"
      viewBox="0 0 24 24"
      className="mt-1 h-5 w-5 shrink-0 fill-none stroke-current text-brass-deep"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      aria-label="WhatsApp"
      role="img"
      viewBox="0 0 24 24"
      className="mt-1 h-5 w-5 shrink-0 fill-current text-brass-deep"
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.36.1 11.95c0 2.1.55 4.15 1.6 5.96L0 24l6.25-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.59 0 11.96-5.36 11.96-11.95 0-3.19-1.24-6.19-3.5-8.41Zm-8.46 18.34h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.9-9.9 2.65 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.66-2.05-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}
