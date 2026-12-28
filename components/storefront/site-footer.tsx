import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import type { PublicSettings } from "@/lib/settings";
import { telHref, whatsappHref } from "@/lib/whatsapp";

const shopLinks = [
  { href: "/shop", label: "The collection" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/brands", label: "Brands" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/about", label: "About" },
];

const careLinks = [
  { href: "/contact", label: "Contact" },
  { href: "/track-order", label: "Track order" },
  { href: "/locations", label: "Locations" },
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const headingClass = "text-[11px] font-medium uppercase tracking-[0.2em] text-gold";
const linkClass = "inline-flex min-h-8 items-center text-sm text-ink-soft transition hover:text-gold";
const contactClass = "inline-flex min-h-8 items-center gap-2.5 text-sm text-ink-soft transition hover:text-gold";
const iconClass = "h-4 w-4 shrink-0 text-gold";
const socialClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 text-ivory transition hover:border-gold hover:bg-gold hover:text-plum";

function FooterNav({ id, title, links }: { id: string; title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-labelledby={id}>
      <p id={id} className={headingClass}>
        {title}
      </p>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const whatsapp = whatsappHref(CONTACT.phone, `Hello ${settings.businessName}, I have a question.`);
  const phone = telHref(CONTACT.phone);
  const year = new Date().getFullYear();

  return (
    <footer className="on-plum border-t-2 border-gold">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-5 px-4 py-7 sm:px-6 md:grid-cols-[1fr_1fr_1.6fr] lg:grid-cols-[1.3fr_0.8fr_0.8fr_1.4fr] lg:gap-x-10 lg:px-8 lg:py-10">
        <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-3 lg:col-span-1 lg:block">
          <div>
            <Link href="/" className="font-serif text-3xl leading-none font-semibold text-ivory">
              {settings.businessName}
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-6 text-ink-soft">{settings.tagline}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 lg:mt-4">
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className={socialClass} aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href={CONTACT.tiktok} target="_blank" rel="noopener noreferrer" className={socialClass} aria-label="TikTok">
              <TikTokIcon />
            </a>
          </div>
        </div>

        <FooterNav id="footer-shop" title="Shop" links={shopLinks} />
        <FooterNav id="footer-care" title="Customer care" links={careLinks} />

        <div className="col-span-2 min-w-0 border-t border-line pt-5 md:col-span-1 md:border-0 md:pt-0">
          <p className={headingClass}>Contact</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 md:block">
            <li className="w-full">
              <a href={`mailto:${CONTACT.email}`} className={`${contactClass} break-all`}>
                <Mail className={iconClass} aria-hidden />
                {CONTACT.email}
              </a>
            </li>
            {phone ? (
              <li>
                <a href={phone} className={contactClass}>
                  <Phone className={iconClass} aria-hidden />
                  {CONTACT.phone}
                </a>
              </li>
            ) : null}
            {whatsapp ? (
              <li>
                <a href={whatsapp} className={contactClass} rel="noreferrer">
                  <MessageCircle className={iconClass} aria-hidden />
                  WhatsApp support
                </a>
              </li>
            ) : null}
            <li className="flex w-full items-start gap-2.5 pt-1.5 text-sm leading-6 text-ink-soft">
              <MapPin className={`${iconClass} mt-1`} aria-hidden />
              <address className="not-italic">
                <span className="block">{CONTACT.lagos}</span>
                <span className="block">Benin City: {CONTACT.benin}</span>
              </address>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line bg-black/15">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 py-3 pr-20 pl-4 text-xs text-muted sm:pl-6 lg:pl-8 2xl:pr-8">
          <p>
            © {year} {settings.businessName}
          </p>
          <ul className="flex items-center gap-5">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-8 items-center transition hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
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
