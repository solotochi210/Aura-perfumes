import type { MetadataRoute } from "next";
import { getCatalogFacets, listBestsellers, listProductSlugs } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/brands`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/new-arrivals`, lastModified: new Date(), changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/locations`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/track-order`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/delivery`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/returns`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    if (!process.env.DATABASE_URL) return entries;
    const [products, facets, bestsellers] = await Promise.all([
      listProductSlugs(),
      getCatalogFacets(),
      listBestsellers(8),
    ]);
    for (const facet of facets.genders) {
      entries.push({
        url: `${base}/collections/${facet.value.toLowerCase()}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
    if (bestsellers.length > 0) {
      entries.push({ url: `${base}/bestsellers`, lastModified: new Date(), changeFrequency: "daily", priority: 0.6 });
    }
    for (const product of products) {
      entries.push({
        url: `${base}/product/${product.slug}`,
        lastModified: product.createdAt,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error("Sitemap product list skipped", error);
  }

  return entries;
}
