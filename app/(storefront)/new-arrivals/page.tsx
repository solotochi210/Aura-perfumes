import type { Metadata } from "next";
import { CollectionView } from "@/components/storefront/collection-view";
import { listNewArrivals } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "New Arrivals",
  description: "See the latest original perfumes added to the Aurane collection.",
  path: "/new-arrivals",
});

export default async function NewArrivalsPage() {
  const products = await listNewArrivals(24);
  return (
    <CollectionView
      kicker="Just in"
      title="New Arrivals"
      intro="The latest bottles added to the Aurane collection."
      products={products}
      emptyText="New bottles will appear here as they arrive."
      moreHref="/shop?sort=newest"
      moreLabel="See the shop by newest"
    />
  );
}
