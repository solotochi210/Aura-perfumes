import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { AnnouncementBar } from "@/components/storefront/announcement-bar";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { VisitBeacon } from "@/components/storefront/visit-beacon";
import { CONTACT } from "@/lib/contact";
import { getPublicSettings } from "@/lib/settings";
import { getSiteUrl } from "@/lib/utils";

const CartDrawer = dynamic(() =>
  import("@/components/storefront/cart-drawer").then((mod) => mod.CartDrawer),
);

export const metadata: Metadata = {
  robots: { index: true, follow: true },
};

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSettings();
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.businessName,
    url: getSiteUrl(),
    email: CONTACT.email,
    telephone: CONTACT.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.benin,
      addressLocality: "Benin City",
      addressRegion: "Edo",
      addressCountry: "NG",
    },
    areaServed: [CONTACT.lagos, "Benin City", "Nigeria"],
    sameAs: [CONTACT.instagram, CONTACT.tiktok],
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
      />
      <VisitBeacon />
      <div className="sticky top-0 z-40">
        <AnnouncementBar />
        <SiteHeader businessName={settings.businessName} />
      </div>
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <CartDrawer />
    </div>
  );
}
