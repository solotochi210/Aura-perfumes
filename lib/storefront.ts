import { unstable_cache } from "next/cache";
import { CATALOG_TAG } from "@/lib/cache-tags";
import { publicProductSelect } from "@/lib/catalog";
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

export async function getAdminStorefront() {
  const [slides, gallery, products] = await Promise.all([
    db.heroSlide.findMany({ orderBy: { position: "asc" }, select: { productId: true } }),
    loadGallery(),
    db.product.findMany({
      select: { id: true, name: true, category: true, images: true, price: true },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
  ]);
  return {
    slideIds: slides.map((slide) => slide.productId),
    gallery,
    products: products.map(({ images, ...product }) => ({ ...product, image: images[0] ?? null })),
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
