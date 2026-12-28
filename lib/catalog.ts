import { cache } from "react";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { CATALOG_TAG } from "@/lib/cache-tags";
import { GENDERS, type Gender } from "@/lib/constants";
import { db, shareInFlight, withDatabase } from "@/lib/db";
import type { ShopQuery } from "@/lib/validations/order";

export const publicProductSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  compareAtPrice: true,
  gender: true,
  scentFamily: true,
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
const listed = { name: { notIn: retiredSampleNames } } satisfies Prisma.ProductWhereInput;

export const inStockProductWhere = {
  ...listed,
  stockStatus: "IN_STOCK",
  stockQty: { gt: 0 },
} satisfies Prisma.ProductWhereInput;

async function loadNewArrivals(take: number) {
  return db.product.findMany({
    where: { stockStatus: "IN_STOCK", ...listed },
    select: publicProductSelect,
    orderBy: { createdAt: "desc" },
    take,
  });
}

let buildCatalog: Promise<PublicProduct[]> | undefined;

/** During a production build every product page is rendered at once, so read the catalogue in one query. */
function loadBuildCatalog() {
  buildCatalog ??= db.product
    .findMany({
      select: publicProductSelect,
      orderBy: [{ stockStatus: "asc" }, { name: "asc" }],
    })
    .catch((error: unknown) => {
      buildCatalog = undefined;
      throw error;
    });
  return buildCatalog;
}

function isProductionBuild() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

async function loadProductBySlug(slug: string) {
  if (isProductionBuild()) {
    return (await loadBuildCatalog()).find((product) => product.slug === slug) ?? null;
  }
  return db.product.findUnique({
    where: { slug },
    select: publicProductSelect,
  });
}

async function loadProductSlugs() {
  return db.product.findMany({
    where: listed,
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

function shopWhere(query: ShopQuery): Prisma.ProductWhereInput {
  const price: Prisma.IntFilter = {};
  if (query.min !== undefined) price.gte = Math.round(query.min * 100);
  if (query.max !== undefined) price.lte = Math.round(query.max * 100);

  return {
    ...listed,
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
            { category: { contains: query.q, mode: "insensitive" } },
            { scentFamily: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(query.category ? { category: query.category } : {}),
    ...(query.gender ? { gender: query.gender } : {}),
    ...(query.scent ? { scentFamily: { equals: query.scent, mode: "insensitive" } } : {}),
    ...(query.sale ? { compareAtPrice: { gt: db.product.fields.price }, AND: [{ price: { gt: 0 } }] } : {}),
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

export async function listNewArrivals(take = 8) {
  return withDatabase([], () =>
    unstable_cache(() => loadNewArrivals(take), ["new-arrivals-v2", String(take)], catalogCache)(),
  );
}

async function loadBestsellers(take: number) {
  const ranked = await db.orderItem.groupBy({
    by: ["productId"],
    where: {
      order: { status: { in: ["PAID", "FULFILLED"] }, refundRequired: false },
      product: listed,
    },
    _sum: { quantity: true },
    orderBy: [{ _sum: { quantity: "desc" } }, { productId: "asc" }],
    take,
  });
  if (ranked.length === 0) return [];
  const products = await db.product.findMany({
    where: { id: { in: ranked.map((row) => row.productId) } },
    select: publicProductSelect,
  });
  const byId = new Map(products.map((product) => [product.id, product]));
  return ranked.flatMap((row) => {
    const product = byId.get(row.productId);
    return product ? [product] : [];
  });
}

export async function listBestsellers(take = 8) {
  return withDatabase([], () =>
    unstable_cache(
      () => shareInFlight(`bestsellers:${take}`, () => loadBestsellers(take)),
      ["bestsellers-v2", String(take)],
      catalogCache,
    )(),
  );
}

async function loadCategories() {
  return db.product.findMany({
    where: listed,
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
    where: { ...listed, sizeMl: { gt: 0 } },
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

export type CollectionFacet = {
  value: string;
  count: number;
  image: string | null;
};

export type CatalogFacets = {
  genders: (CollectionFacet & { value: Gender })[];
  scents: CollectionFacet[];
  brands: CollectionFacet[];
  sale: CollectionFacet | null;
};

async function loadFacets(): Promise<CatalogFacets> {
  const rows = await db.product.findMany({
    where: listed,
    select: {
      category: true,
      gender: true,
      scentFamily: true,
      images: true,
      price: true,
      compareAtPrice: true,
      stockStatus: true,
    },
    orderBy: [{ stockStatus: "asc" }, { featured: "desc" }, { createdAt: "desc" }],
  });

  const genders = new Map<Gender, CollectionFacet & { value: Gender }>();
  const scents = new Map<string, CollectionFacet>();
  const brands = new Map<string, CollectionFacet>();
  let sale: CollectionFacet | null = null;

  const bump = (map: Map<string, CollectionFacet>, key: string, value: string, image: string | null) => {
    const current = map.get(key);
    if (current) {
      current.count += 1;
      current.image ??= image;
    } else {
      map.set(key, { value, count: 1, image });
    }
  };

  for (const row of rows) {
    const image = row.images[0] ?? null;
    if (row.category) bump(brands, row.category, row.category, image);
    const scent = row.scentFamily.trim();
    if (scent) bump(scents, scent.toLowerCase(), scent, image);
    if (row.gender) {
      const current = genders.get(row.gender);
      if (current) {
        current.count += 1;
        current.image ??= image;
      } else {
        genders.set(row.gender, { value: row.gender, count: 1, image });
      }
    }
    if (row.compareAtPrice && row.price > 0 && row.compareAtPrice > row.price) {
      sale ??= { value: "sale", count: 0, image };
      sale.count += 1;
      sale.image ??= image;
    }
  }

  return {
    genders: GENDERS.flatMap((gender) => {
      const facet = genders.get(gender);
      return facet ? [facet] : [];
    }),
    scents: [...scents.values()].sort((a, b) => a.value.localeCompare(b.value)),
    brands: [...brands.values()].sort((a, b) => a.value.localeCompare(b.value, "en", { sensitivity: "base" })),
    sale,
  };
}

export const getCatalogFacets = cache(async () =>
  withDatabase<CatalogFacets>({ genders: [], scents: [], brands: [], sale: null }, () =>
    unstable_cache(() => shareInFlight("catalog-facets", loadFacets), ["catalog-facets-v2"], catalogCache)(),
  ),
);

async function loadSuggestions(term: string) {
  return db.product.findMany({
    where: {
      ...listed,
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        { category: { contains: term, mode: "insensitive" } },
        { scentFamily: { contains: term, mode: "insensitive" } },
      ],
    },
    select: { slug: true, name: true, category: true, price: true, images: true },
    orderBy: [{ stockStatus: "asc" }, { name: "asc" }],
    take: 6,
  });
}

export async function listSearchSuggestions(term: string) {
  const normalized = term.trim().toLowerCase();
  const rows = await withDatabase([], () => shareInFlight(`search:${normalized}`, () => loadSuggestions(normalized)));
  return rows.map(({ images, ...row }) => ({ ...row, image: images[0] ?? null }));
}

export async function listProductsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await withDatabase([], () =>
    db.product.findMany({ where: { id: { in: ids } }, select: publicProductSelect }),
  );
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [row] : [];
  });
}

async function loadRelatedProducts(slug: string, category: string) {
  if (isProductionBuild()) {
    return (await loadBuildCatalog())
      .filter(
        (product) =>
          product.slug !== slug && product.category === category && !retiredSampleNames.includes(product.name),
      )
      .slice(0, 4);
  }
  return db.product.findMany({
    where: {
      slug: { not: slug },
      category,
      ...listed,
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
      ["related-products-v2", slug, category],
      catalogCache,
    )(),
  );
}

export async function searchProducts(query: ShopQuery) {
  const cacheKey = JSON.stringify({
    q: query.q ?? "",
    category: query.category ?? "",
    gender: query.gender ?? "",
    scent: query.scent ?? "",
    sale: query.sale ?? "",
    size: query.size ?? "",
    min: query.min ?? "",
    max: query.max ?? "",
    page: query.page ?? 1,
    sort: query.sort ?? "",
  });

  return withDatabase(
    { items: [] as PublicProduct[], totalCount: 0, page: 1, pageCount: 0 },
    () => unstable_cache(() => loadSearchProducts(query), ["shop-search-v2", cacheKey], catalogCache)(),
  );
}

export const getProductBySlug = cache(async (slug: string) => {
  return withDatabase(null, () =>
    unstable_cache(() => loadProductBySlug(slug), ["product-by-slug-v2", slug], {
      tags: [CATALOG_TAG, `product:${slug}`],
      revalidate: 300,
    })(),
  );
});

export async function listProductSlugs() {
  return withDatabase([], () => unstable_cache(loadProductSlugs, ["product-slugs"], catalogCache)());
}
