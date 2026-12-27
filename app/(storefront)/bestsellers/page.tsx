import type { Metadata } from "next";
import { CollectionView } from "@/components/storefront/collection-view";
import { listBestsellers } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const products = await listBestsellers(24);
  return pageMetadata({
    title: "Bestsellers",
    description: "The perfumes Aurane customers order most.",
    path: "/bestsellers",
    noIndex: products.length === 0,
  });
}

export default async function BestsellersPage() {
  const products = await listBestsellers(24);
  return (
    <CollectionView
      kicker="Most loved"
      title="Bestsellers"
      intro="The perfumes our customers order most."
      products={products}
      emptyText="Bestsellers will appear here once orders come in."
    />
  );
}
