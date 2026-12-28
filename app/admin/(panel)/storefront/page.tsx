import { GalleryEditor } from "@/components/admin/gallery-editor";
import { HeroSlidesEditor } from "@/components/admin/hero-slides-editor";
import { ScentOfDayEditor } from "@/components/admin/scent-of-day-editor";
import { formatDate } from "@/lib/money";
import { listNewsletterSubscribers } from "@/lib/newsletter";
import { requireAdmin } from "@/lib/require-admin";
import { getAdminStorefront } from "@/lib/storefront";

export default async function AdminStorefrontPage() {
  await requireAdmin();
  const [storefront, subscribers] = await Promise.all([getAdminStorefront(), listNewsletterSubscribers()]);
  const active = subscribers.filter((subscriber) => !subscriber.unsubscribedAt).length;

  return (
    <div className="max-w-4xl space-y-12">
      <header>
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Shop front</p>
        <h1 className="font-serif text-4xl">Storefront</h1>
      </header>
      <section>
        <h2 className="font-serif text-3xl">Top 6 slider</h2>
        <p className="mt-2 mb-5 text-sm text-muted">Choose up to six perfumes and arrange their ranking.</p>
        <HeroSlidesEditor slideIds={storefront.slideIds} products={storefront.products} />
      </section>
      <section>
        <h2 className="font-serif text-3xl">Scent of the Day</h2>
        <p className="mt-2 mb-5 text-sm text-muted">
          Pick one perfume to feature. Automatic rotation, or a pick that runs out of stock, shows a different in-stock
          perfume each day.
        </p>
        <ScentOfDayEditor initialId={storefront.scentOfDayId} products={storefront.products} />
      </section>
      <section>
        <h2 className="font-serif text-3xl">Instagram gallery</h2>
        <p className="mt-2 mb-5 text-sm text-muted">
          These photos appear on the homepage and link to your Instagram. The gallery stays hidden until you add photos.
        </p>
        <GalleryEditor initialImages={storefront.gallery} />
      </section>
      <section>
        <h2 className="font-serif text-3xl">Newsletter subscribers</h2>
        <p className="mt-2 mb-5 text-sm text-muted">{active} active</p>
        {subscribers.length === 0 ? (
          <p className="border border-line px-6 py-10 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
            Subscribers will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-line border border-line rounded-2xl bg-paper shadow-soft overflow-hidden">
            {subscribers.map((subscriber) => (
              <li key={subscriber.id} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm">
                <span>{subscriber.email}</span>
                <span className="text-xs text-muted">
                  {subscriber.unsubscribedAt
                    ? `Unsubscribed ${formatDate(subscriber.unsubscribedAt)}`
                    : `Consented ${formatDate(subscriber.consentedAt)}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
