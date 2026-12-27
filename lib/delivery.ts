import { cache } from "react";
import { unstable_cache } from "next/cache";
import { SETTINGS_TAG } from "@/lib/cache-tags";
import { db, withDatabase } from "@/lib/db";
import { NIGERIAN_STATES } from "@/lib/nigeria";

async function loadDeliveryRates() {
  return db.deliveryRate.findMany({
    select: { state: true, fee: true },
    orderBy: { state: "asc" },
  });
}

export const getDeliveryRates = cache(async () => {
  return withDatabase([] as { state: string; fee: number }[], () =>
    unstable_cache(loadDeliveryRates, ["delivery-rates"], {
      tags: [SETTINGS_TAG],
      revalidate: 300,
    })(),
  );
});

export function ratesByState(rows: { state: string; fee: number }[]) {
  const map = new Map(rows.map((row) => [row.state, row.fee]));
  return NIGERIAN_STATES.map((state) => ({
    state,
    fee: map.get(state) ?? null,
  }));
}
