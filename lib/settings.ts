import { cache } from "react";
import { unstable_cache } from "next/cache";
import { SETTINGS_TAG } from "@/lib/cache-tags";
import { db, withDatabase } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/lib/constants";

export type PublicSettings = typeof DEFAULT_SETTINGS;

const publicSettingsSelect = {
  businessName: true,
  tagline: true,
  businessEmail: true,
  businessPhone: true,
  businessAddress: true,
  bankName: true,
  accountName: true,
  accountNumber: true,
  deliveryFee: true,
  whatsappNumber: true,
} as const;

async function loadPublicSettings() {
  return db.settings.findUnique({
    where: { id: "default" },
    select: publicSettingsSelect,
  });
}

export const getPublicSettings = cache(async (): Promise<PublicSettings> => {
  const row = await withDatabase(null, () =>
    unstable_cache(loadPublicSettings, ["public-settings"], {
      tags: [SETTINGS_TAG],
      revalidate: 300,
    })(),
  );
  return row ?? DEFAULT_SETTINGS;
});
