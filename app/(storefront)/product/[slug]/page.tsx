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
  const description = product.description.slice(0, 160);
  return {
    title: product.name,
    description,
    alternates: { canonical: `${getSiteUrl()}/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      images: product.images[0]
        ? [{ url: product.images[0], alt: `${product.name} perfume${product.sizeMl > 0 ? `, ${product.sizeMl}ml` : ""}` }]
        : undefined,
    },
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
        offers: {
          "@type": "Offer",
          url: `${getSiteUrl()}/product/${product.slug}`,
          priceCurrency: "NGN",
          price: (product.price / 100).toFixed(2),
          availability,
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
    <article className="mx-auto max-w-6xl px-5 py-12 md:py-16">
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
          <div className="mt-8 grid grid-cols-1 items-stretch gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
              />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
