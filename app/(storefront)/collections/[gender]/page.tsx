import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/storefront/collection-view";
import { searchProducts } from "@/lib/catalog";
import { GENDER_LABELS, GENDERS } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

function findGender(value: string) {
  return GENDERS.find((gender) => gender.toLowerCase() === value);
}

export function generateStaticParams() {
  return GENDERS.map((gender) => ({ gender: gender.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ gender: string }> }): Promise<Metadata> {
  const gender = findGender((await params).gender);
  if (!gender) return { title: "Collection" };
  const label = GENDER_LABELS[gender];
  const result = await searchProducts({ gender });
  return pageMetadata({
    title: `${label} perfumes`,
    description: `Shop original ${label.toLowerCase()} perfumes at Aurane, delivered across Nigeria.`,
    path: `/collections/${gender.toLowerCase()}`,
    noIndex: result.totalCount === 0,
  });
}

export default async function GenderCollectionPage({ params }: { params: Promise<{ gender: string }> }) {
  const gender = findGender((await params).gender);
  if (!gender) notFound();
  const result = await searchProducts({ gender });
  if (result.totalCount === 0) notFound();
  const label = GENDER_LABELS[gender];

  return (
    <CollectionView
      kicker="Collection"
      title={label}
      intro={`${result.totalCount} ${result.totalCount === 1 ? "perfume" : "perfumes"} in the ${label.toLowerCase()} collection.`}
      products={result.items}
      emptyText="This collection is empty."
      moreHref={`/shop?gender=${gender}`}
      moreLabel={result.totalCount > result.items.length ? `View all ${result.totalCount}` : "Filter this collection"}
    />
  );
}
