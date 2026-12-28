import type { Metadata } from "next";
import { WishlistView } from "@/components/storefront/wishlist-view";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Wishlist",
  description: "The Aurane perfumes you saved on this device.",
  path: "/wishlist",
  noIndex: true,
});

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <header className="blush-wash mb-10 rounded-[2rem] border border-gold/30 px-6 py-8 sm:px-10 sm:py-10">
        <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Saved</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">Wishlist</h1>
        <p className="mt-4 text-sm text-ink-soft">Your saved perfumes stay on this device.</p>
      </header>
      <WishlistView />
    </div>
  );
}
