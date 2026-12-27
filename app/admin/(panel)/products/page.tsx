import Link from "next/link";
import { db } from "@/lib/db";
import { ProductManager } from "@/components/admin/product-manager";

const PAGE_SIZE = 40;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const requestedPage = Number(rawPage ?? "1");
  const safeRequestedPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [totalCount, requestedProducts] = await Promise.all([
    db.product.count(),
    db.product.findMany({
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip: (safeRequestedPage - 1) * PAGE_SIZE,
      include: { history: { orderBy: { createdAt: "desc" }, take: 3 } },
    }),
  ]);
  const pageCount = Math.ceil(totalCount / PAGE_SIZE);
  const page = Math.min(safeRequestedPage, Math.max(pageCount, 1));
  const products =
    page === safeRequestedPage || totalCount === 0
      ? requestedProducts
      : await db.product.findMany({
          orderBy: { createdAt: "desc" },
          take: PAGE_SIZE,
          skip: (page - 1) * PAGE_SIZE,
          include: { history: { orderBy: { createdAt: "desc" }, take: 3 } },
        });

  return (
    <div>
      <ProductManager
        products={products.map((product) => ({
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          gender: product.gender,
          scentFamily: product.scentFamily,
          costPrice: product.costPrice,
          stockStatus: product.stockStatus,
          stockQty: product.stockQty,
          color: product.color,
          texture: product.texture,
          images: product.images,
          category: product.category,
          sizeMl: product.sizeMl,
          featured: product.featured,
          history: product.history.map((entry) => entry.note),
        }))}
      />
      {pageCount > 1 ? (
        <nav aria-label="Product pages" className="mt-8 flex items-center justify-center gap-5 text-sm">
          {page > 1 ? (
            <Link href={`/admin/products?page=${page - 1}`} className="inline-flex min-h-11 items-center underline">
              Previous
            </Link>
          ) : (
            <span className="text-muted">Previous</span>
          )}
          <span className="text-muted">
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link href={`/admin/products?page=${page + 1}`} className="inline-flex min-h-11 items-center underline">
              Next
            </Link>
          ) : (
            <span className="text-muted">Next</span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
