import { revalidateTag } from "next/cache";

export const CATALOG_TAG = "catalog";
export const SETTINGS_TAG = "settings";

export function revalidateCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
}

export function revalidateSettings() {
  revalidateTag(SETTINGS_TAG, { expire: 0 });
}
