"use server";

import { z } from "zod";
import { listProductsByIds } from "@/lib/catalog";
import { db, withDatabase } from "@/lib/db";
import { wishlistIdsSchema } from "@/lib/validations/storefront";

export async function loadWishlist(ids: unknown) {
  const parsed = wishlistIdsSchema.safeParse(ids);
  if (!parsed.success) return [];
  return listProductsByIds(parsed.data);
}

const pathSchema = z.string().trim().min(1).max(200);

export async function recordVisit(path: string) {
  const parsed = pathSchema.safeParse(path);
  if (!parsed.success || parsed.data.startsWith("/admin")) return;
  await withDatabase(undefined, () => db.visit.create({ data: { path: parsed.data } }));
}
