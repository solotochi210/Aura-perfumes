"use server";

import { revalidatePath } from "next/cache";
import { revalidateCatalog } from "@/lib/cache-tags";
import { actionError, type ActionResult } from "@/lib/errors";
import { requireAdmin } from "@/lib/require-admin";
import { replaceGalleryPhotos, replaceHeroSlides, saveScentOfDayChoice } from "@/lib/storefront";
import { gallerySchema, heroSlidesSchema, scentOfDaySchema } from "@/lib/validations/storefront";

function refresh() {
  revalidateCatalog();
  revalidatePath("/");
  revalidatePath("/admin/storefront");
}

export async function saveHeroSlides(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = heroSlidesSchema.parse(input);
    await replaceHeroSlides(data.productIds, session.user.id);
    refresh();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The slider could not be saved.") };
  }
}

export async function saveScentOfDay(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = scentOfDaySchema.parse(input);
    await saveScentOfDayChoice(data.productId, session.user.id);
    refresh();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "Scent of the Day could not be saved.") };
  }
}

export async function saveGallery(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = gallerySchema.parse(input);
    await replaceGalleryPhotos(data.images, session.user.id);
    refresh();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The gallery could not be saved.") };
  }
}
