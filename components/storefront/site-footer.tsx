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

const linkClass =
  "inline-flex min-h-7 items-center text-[13px] text-ink-soft transition duration-200 hover:translate-x-0.5 hover:text-gold";
const contactClass = "inline-flex min-h-7 items-center gap-2 text-[13px] text-ink-soft transition hover:text-gold";
const iconClass = "h-3.5 w-3.5 shrink-0 text-gold";
const socialClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 bg-ivory/5 text-ivory transition hover:border-gold hover:bg-gold hover:text-plum";

function FooterHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-gold">
      <span className="h-1 w-1 rotate-45 bg-gold" aria-hidden />
      {children}
    </p>
  );
}

function FooterNav({ id, title, links }: { id: string; title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-labelledby={id} className="md:pt-3">
      <FooterHeading id={id}>{title}</FooterHeading>
      <ul className="mt-1.5">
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
    <footer className="on-plum footer-glow relative overflow-hidden rounded-t-[2rem]">
      <span
        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent sm:inset-x-24"
        aria-hidden
      />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-4 px-4 pt-6 pb-8 sm:px-6 md:grid-cols-[1fr_1fr_1.7fr] lg:grid-cols-[1.2fr_0.75fr_0.75fr_1.5fr] lg:items-start lg:gap-x-10 lg:px-8 lg:pt-7">
        <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-3 lg:col-span-1 lg:block">
          <div>
            <Link href="/" className="font-serif text-3xl leading-none font-semibold text-ivory">
              {settings.businessName}
            </Link>
            <span className="mt-2 hidden h-px w-10 bg-gold lg:block" aria-hidden />
            <p className="mt-1 max-w-xs font-serif text-base leading-6 text-ink-soft italic lg:mt-2">{settings.tagline}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 lg:mt-3">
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

        <div className="col-span-2 min-w-0 rounded-2xl border border-gold/20 bg-black/15 px-4 py-3 md:col-span-1">
          <FooterHeading>Contact</FooterHeading>
          <ul className="mt-1 flex flex-wrap gap-x-4 md:block">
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
            <li className="mt-1 flex w-full items-start gap-2 border-t border-line pt-2 text-[13px] leading-5 text-ink-soft">
              <MapPin className={`${iconClass} mt-0.5`} aria-hidden />
              <address className="not-italic">
                {CONTACT.lagos}
                <span className="px-1.5 text-gold" aria-hidden>
                  ·
                </span>
                Benin City: {CONTACT.benin}
              </address>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line bg-black/20">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 py-2 pr-20 pl-4 text-xs text-muted sm:pl-6 lg:pl-8 2xl:pr-8">
          <p>
            © {year} {settings.businessName}
          </p>
          <ul className="flex items-center gap-5">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-7 items-center transition hover:text-gold">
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
