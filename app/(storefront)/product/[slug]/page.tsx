import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductDetail } from "@/components/storefront/product-detail";
import { getProductBySlug, listProductSlugs, listRelatedProducts } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 300;

export async function generateStaticParams() {
  const products = await listProductSlugs();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Perfume" };
  const summary = product.description.replace(/\s+/g, " ").trim();
  const lead =
    summary.length < 60
      ? `Shop ${product.name} by ${product.category} at Aurane. Original fragrance delivered across Nigeria.`
      : summary.toLowerCase().includes(product.name.toLowerCase())
        ? summary
        : `${product.name} by ${product.category}. ${summary}`;
  const description = lead.length > 160 ? `${lead.slice(0, 157).trimEnd()}...` : lead;
  return {
    title: product.name,
    description,
    alternates: { canonical: `${getSiteUrl()}/product/${product.slug}` },
    openGraph: {
      type: "website",
      siteName: "Aurane",
      locale: "en_NG",
      url: `${getSiteUrl()}/product/${product.slug}`,
      title: product.name,
      description,
      images: product.images[0]
        ? [{ url: product.images[0], alt: `${product.name} perfume${product.sizeMl > 0 ? `, ${product.sizeMl}ml` : ""}` }]
        : undefined,
    },
    twitter: { card: "summary_large_image", title: product.name, description },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = await listRelatedProducts(product.slug, product.category);

  const availability =
    product.stockStatus === "IN_STOCK" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.description,
        image: product.images,
        sku: product.id,
        brand: { "@type": "Brand", name: product.category },
        ...(product.scentFamily ? { category: product.scentFamily } : {}),
        offers: {
          "@type": "Offer",
          url: `${getSiteUrl()}/product/${product.slug}`,
          priceCurrency: "NGN",
          price: (product.price / 100).toFixed(2),
          availability,
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: "Aurane" },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: getSiteUrl() },
          { "@type": "ListItem", position: 2, name: "Shop", item: `${getSiteUrl()}/shop` },
          {
            "@type": "ListItem",
            position: 3,
            name: product.category,
            item: `${getSiteUrl()}/shop?category=${encodeURIComponent(product.category)}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: product.name,
            item: `${getSiteUrl()}/product/${product.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <article className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.16em] text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href="/shop" className="hover:text-ink">
              Shop
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-ink">
              {product.category}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="text-ink">{product.name}</li>
        </ol>
      </nav>
      <ProductDetail
        product={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice ?? null,
          gender: product.gender ?? null,
          scentFamily: product.scentFamily ?? "",
          sizeMl: product.sizeMl,
          category: product.category,
          images: product.images,
          stockStatus: product.stockStatus,
          stockQty: product.stockQty,
        }}
      />
      {related.length > 0 ? (
        <section className="mt-20">
          <h2 className="font-serif text-4xl">Related products</h2>
          <div className="mt-8 grid grid-cols-2 items-stretch gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                sizes="(min-width: 1024px) 22vw, 48vw"
              />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
