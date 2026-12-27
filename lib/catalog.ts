import { cache } from "react";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { CATALOG_TAG } from "@/lib/cache-tags";
import { db, withDatabase } from "@/lib/db";
import type { ShopQuery } from "@/lib/validations/order";

export const publicProductSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  stockStatus: true,
  images: true,
  category: true,
  slug: true,
  sizeMl: true,
  featured: true,
  stockQty: true,
  createdAt: true,
} satisfies Prisma.ProductSelect;

export type PublicProduct = Prisma.ProductGetPayload<{
  select: typeof publicProductSelect;
}>;

type AssertNoCost = "costPrice" extends keyof PublicProduct ? never : true;
const _assertNoCost: AssertNoCost = true;
void _assertNoCost;

const retiredSampleNames = ["Irora", "Amber Veil", "Cedar Psalm", "Citrus Hour", "Noir Petal", "Salt Silk"];
const catalogCache = { tags: [CATALOG_TAG], revalidate: 300 };

async function loadNewArrivals() {
  return db.product.findMany({
    where: { stockStatus: "IN_STOCK", name: { notIn: retiredSampleNames } },
    select: publicProductSelect,
    orderBy: { createdAt: "desc" },
    take: 8,
  });
}

async function loadProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    select: publicProductSelect,
  });
}

async function loadProductSlugs() {
  return db.product.findMany({
    where: { name: { notIn: retiredSampleNames } },
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

function shopWhere(query: ShopQuery): Prisma.ProductWhereInput {
  const price: Prisma.IntFilter = {};
  if (query.min !== undefined) price.gte = Math.round(query.min * 100);
  if (query.max !== undefined) price.lte = Math.round(query.max * 100);

  return {
    name: { notIn: retiredSampleNames },
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
            { category: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(query.category ? { category: query.category } : {}),
    ...(query.size ? { sizeMl: query.size } : {}),
    ...(query.min !== undefined || query.max !== undefined ? { price } : {}),
  };
}

function shopOrderBy(query: ShopQuery): Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] {
  if (query.sort === "price-asc") return { price: "asc" };
  if (query.sort === "price-desc") return { price: "desc" };
  if (query.sort === "newest") return { createdAt: "desc" };
  if (query.sort === "brand" || !query.sort) return [{ category: "asc" }, { name: "asc" }];
  return [{ category: "asc" }, { name: "asc" }];
}

async function loadSearchProducts(query: ShopQuery) {
  const where = shopWhere(query);
  const orderBy = shopOrderBy(query);
  const pageSize = 24;
  const requestedPage = query.page ?? 1;
  const [totalCount, requestedItems] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      select: publicProductSelect,
      orderBy,
      take: pageSize,
      skip: (requestedPage - 1) * pageSize,
    }),
  ]);
  const pageCount = Math.ceil(totalCount / pageSize);
  const page = Math.min(requestedPage, Math.max(pageCount, 1));
  const items =
    page === requestedPage || totalCount === 0
      ? requestedItems
      : await db.product.findMany({
          where,
          select: publicProductSelect,
          orderBy,
          take: pageSize,
          skip: (page - 1) * pageSize,
        });
  return { items, totalCount, page, pageCount };
}

export async function listNewArrivals() {
  return withDatabase([], () =>
    unstable_cache(loadNewArrivals, ["new-arrivals"], catalogCache)(),
  );
}

async function loadCategories() {
  return db.product.findMany({
    where: { name: { notIn: retiredSampleNames } },
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });
}

export async function listCategories() {
  const rows = await withDatabase([], () =>
    unstable_cache(loadCategories, ["product-categories"], catalogCache)(),
  );
  return rows.map((row) => row.category).filter(Boolean);
}

async function loadSizes() {
  return db.product.findMany({
    where: { name: { notIn: retiredSampleNames }, sizeMl: { gt: 0 } },
    distinct: ["sizeMl"],
    select: { sizeMl: true },
    orderBy: { sizeMl: "asc" },
  });
}

export async function listSizes() {
  const rows = await withDatabase([], () =>
    unstable_cache(loadSizes, ["product-sizes"], catalogCache)(),
  );
  return rows.map((row) => row.sizeMl);
}

async function loadRelatedProducts(slug: string, category: string) {
  return db.product.findMany({
    where: {
      slug: { not: slug },
      category,
      name: { notIn: retiredSampleNames },
    },
    select: publicProductSelect,
    orderBy: [{ stockStatus: "asc" }, { name: "asc" }],
    take: 4,
  });
}

export async function listRelatedProducts(slug: string, category: string) {
  return withDatabase([], () =>
    unstable_cache(
      () => loadRelatedProducts(slug, category),
      ["related-products", slug, category],
      catalogCache,
    )(),
  );
}

export async function searchProducts(query: ShopQuery) {
  const cacheKey = JSON.stringify({
    q: query.q ?? "",
    category: query.category ?? "",
    size: query.size ?? "",
    min: query.min ?? "",
    max: query.max ?? "",
    page: query.page ?? 1,
    sort: query.sort ?? "",
  });

  return withDatabase(
    { items: [] as PublicProduct[], totalCount: 0, page: 1, pageCount: 0 },
    () => unstable_cache(() => loadSearchProducts(query), ["shop-search", cacheKey], catalogCache)(),
  );
}

export const getProductBySlug = cache(async (slug: string) => {
  return withDatabase(null, () =>
    unstable_cache(() => loadProductBySlug(slug), ["product-by-slug", slug], {
      tags: [CATALOG_TAG, `product:${slug}`],
      revalidate: 300,
    })(),
  );
});

export async function listProductSlugs() {
  return withDatabase([], () => unstable_cache(loadProductSlugs, ["product-slugs"], catalogCache)());
}
