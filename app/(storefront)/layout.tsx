import dynamic from "next/dynamic";
import { AnnouncementMarquee } from "@/components/storefront/announcement-marquee";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { VisitBeacon } from "@/components/storefront/visit-beacon";
import { getPublicSettings } from "@/lib/settings";

const CartDrawer = dynamic(() =>
  import("@/components/storefront/cart-drawer").then((mod) => mod.CartDrawer),
);

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSettings();

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <VisitBeacon />
      <div className="sticky top-0 z-40">
        <AnnouncementMarquee />
        <SiteHeader businessName={settings.businessName} />
      </div>
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <CartDrawer />
    </div>
  );
}
