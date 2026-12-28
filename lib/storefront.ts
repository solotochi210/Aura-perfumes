import { unstable_cache } from "next/cache";
import { CATALOG_TAG } from "@/lib/cache-tags";
import { inStockProductWhere, publicProductSelect, type PublicProduct } from "@/lib/catalog";
import { lagosDay, rotationIndex } from "@/lib/daily-rotation";
import { db, dbTransaction, withDatabase } from "@/lib/db";
import { writeAdminAudit } from "@/lib/admin-audit";

const storefrontCache = { tags: [CATALOG_TAG], revalidate: 300 };

async function loadHeroSlides() {
  const slides = await db.heroSlide.findMany({
    orderBy: { position: "asc" },
    select: { product: { select: publicProductSelect } },
    take: 6,
  });
  return slides.map((slide) => slide.product);
}

export async function listHeroSlides() {
  return withDatabase([], () => unstable_cache(loadHeroSlides, ["hero-slides-v1"], storefrontCache)());
}

async function loadGallery() {
  const photos = await db.galleryPhoto.findMany({
    orderBy: { position: "asc" },
    select: { imageUrl: true },
    take: 8,
  });
  return photos.map((photo) => photo.imageUrl);
}

export async function listGalleryPhotos() {
  return withDatabase([], () => unstable_cache(loadGallery, ["gallery-photos-v1"], storefrontCache)());
}

async function loadScentOfDay(day: number): Promise<PublicProduct | null> {
  const [chosen, candidates] = await Promise.all([
    db.scentOfDay.findFirst({
      where: { id: "default", product: inStockProductWhere },
      select: { product: { select: publicProductSelect } },
    }),
    db.product.findMany({
      where: { ...inStockProductWhere, images: { isEmpty: false } },
      select: { id: true },
      orderBy: { id: "asc" },
    }),
  ]);
  if (chosen) return chosen.product;
  const pick = candidates[rotationIndex(day, candidates.length)];
  if (!pick) return null;
  return db.product.findUnique({ where: { id: pick.id }, select: publicProductSelect });
}

export async function getScentOfDay() {
  const day = lagosDay();
  return withDatabase<PublicProduct | null>(null, () =>
    unstable_cache(() => loadScentOfDay(day), ["scent-of-day-v1", String(day)], storefrontCache)(),
  );
}

export async function saveScentOfDayChoice(productId: string | null, adminId: string) {
  await dbTransaction(async (tx) => {
    if (productId) {
      const product = await tx.product.findFirst({
        where: { id: productId, ...inStockProductWhere },
        select: { id: true },
      });
      if (!product) throw new Error("Choose a perfume that is in stock.");
      await tx.scentOfDay.upsert({
        where: { id: "default" },
        create: { id: "default", productId },
        update: { productId },
      });
    } else {
      await tx.scentOfDay.deleteMany({ where: { id: "default" } });
    }
    await writeAdminAudit(tx, {
      adminId,
      action: "SCENT_OF_DAY_UPDATED",
      entity: "ScentOfDay",
      entityId: "default",
      details: { productId: productId ?? "automatic" },
    });
  });
}

export async function getAdminStorefront() {
  const scent = await db.scentOfDay.findUnique({ where: { id: "default" }, select: { productId: true } });
  const [slides, gallery, products] = await Promise.all([
    db.heroSlide.findMany({ orderBy: { position: "asc" }, select: { productId: true } }),
    loadGallery(),
    db.product.findMany({
      select: { id: true, name: true, category: true, images: true, price: true, stockStatus: true, stockQty: true },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
  ]);
  return {
    slideIds: slides.map((slide) => slide.productId),
    scentOfDayId: scent?.productId ?? null,
    gallery,
    products: products.map(({ images, stockStatus, stockQty, ...product }) => ({
      ...product,
      image: images[0] ?? null,
      inStock: stockStatus === "IN_STOCK" && stockQty > 0,
    })),
  };
}

export async function replaceHeroSlides(productIds: string[], adminId: string) {
  await dbTransaction(async (tx) => {
    const found = await tx.product.count({ where: { id: { in: productIds } } });
    if (found !== productIds.length) throw new Error("One of those perfumes no longer exists.");
    await tx.heroSlide.deleteMany({});
    if (productIds.length > 0) {
      await tx.heroSlide.createMany({
        data: productIds.map((productId, index) => ({ productId, position: index + 1 })),
      });
    }
    await writeAdminAudit(tx, {
      adminId,
      action: "HERO_SLIDES_UPDATED",
      entity: "HeroSlide",
      entityId: "home",
      details: { productIds },
    });
  });
}

export async function replaceGalleryPhotos(images: string[], adminId: string) {
  await dbTransaction(async (tx) => {
    await tx.galleryPhoto.deleteMany({});
    if (images.length > 0) {
      await tx.galleryPhoto.createMany({
        data: images.map((imageUrl, index) => ({ imageUrl, position: index + 1 })),
      });
    }
    await writeAdminAudit(tx, {
      adminId,
      action: "GALLERY_UPDATED",
      entity: "GalleryPhoto",
      entityId: "home",
      details: { count: images.length },
    });
  });
}
