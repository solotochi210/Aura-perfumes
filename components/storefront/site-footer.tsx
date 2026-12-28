import Link from "next/link";
import { CONTACT } from "@/lib/contact";
import type { PublicSettings } from "@/lib/settings";
import { telHref, whatsappHref } from "@/lib/whatsapp";

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const whatsapp = whatsappHref(CONTACT.phone, `Hello ${settings.businessName}, I have a question.`);
  const phone = telHref(CONTACT.phone);
  const year = new Date().getFullYear();

  return (
    <footer className="on-plum border-t-4 border-gold pb-14 sm:pb-6">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="font-serif text-4xl">{settings.businessName}</p>
          <p className="mt-4 max-w-xs text-sm leading-6 text-ink-soft">{settings.tagline}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-brass">Shop</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/shop" className="inline-flex min-h-11 items-center hover:text-brass">
                The collection
              </Link>
            </li>
            <li>
              <Link href="/new-arrivals" className="inline-flex min-h-11 items-center hover:text-brass">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link href="/brands" className="inline-flex min-h-11 items-center hover:text-brass">
                Brands
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="inline-flex min-h-11 items-center hover:text-brass">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/about" className="inline-flex min-h-11 items-center hover:text-brass">
                About
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-brass">Customer care</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/contact" className="inline-flex min-h-11 items-center hover:text-brass">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="inline-flex min-h-11 items-center hover:text-brass">
                Track order
              </Link>
            </li>
            <li>
              <Link href="/locations" className="inline-flex min-h-11 items-center hover:text-brass">
                Locations
              </Link>
            </li>
            <li>
              <Link href="/delivery" className="inline-flex min-h-11 items-center hover:text-brass">
                Delivery
              </Link>
            </li>
            <li>
              <Link href="/returns" className="inline-flex min-h-11 items-center hover:text-brass">
                Returns
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-brass">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-brass">
                Terms
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-brass">Contact</p>
          <ul className="mt-4 space-y-2 text-sm text-ink-soft">
            <li>{CONTACT.lagos}</li>
            <li>Benin City: {CONTACT.benin}</li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-ink">
                {CONTACT.email}
              </a>
            </li>
            {phone ? (
              <li>
                <a href={phone} className="hover:text-ink">
                  {CONTACT.phone}
                </a>
              </li>
            ) : null}
            {whatsapp ? (
              <li>
                <a href={whatsapp} className="hover:text-ink" rel="noreferrer">
                  WhatsApp support
                </a>
              </li>
            ) : null}
          </ul>
          <div className="mt-5 flex items-center gap-3">
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 transition hover:border-gold hover:text-gold"
              aria-label="Instagram"
            >
              <InstagramIcon />
            </a>
            <a
              href={CONTACT.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 transition hover:border-gold hover:text-gold"
              aria-label="TikTok"
            >
              <TikTokIcon />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-line px-5 py-5 text-center text-xs leading-6 text-muted">
        <p className="uppercase tracking-[0.16em]">
          © {year} {settings.businessName}
        </p>
      </div>
    </footer>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current">
      <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-current">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}
