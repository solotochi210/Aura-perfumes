"use server";

import { revalidatePath } from "next/cache";
import { revalidateSettings } from "@/lib/cache-tags";
import { writeAdminAudit } from "@/lib/admin-audit";
import { dbTransaction } from "@/lib/db";
import { actionError, type ActionResult } from "@/lib/errors";
import { requireAdmin } from "@/lib/require-admin";
import { settingsSchema } from "@/lib/validations/settings";
import { deliveryRatesSchema } from "@/lib/validations/delivery";

export async function saveSettings(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = settingsSchema.parse(input);
    await dbTransaction(async (tx) => {
      await tx.settings.upsert({
        where: { id: "default" },
        update: data,
        create: { id: "default", ...data },
      });
      await writeAdminAudit(tx, {
        adminId: session.user.id,
        action: "SETTINGS_UPDATED",
        entity: "Settings",
        entityId: "default",
        details: { fields: Object.keys(data) },
      });
    });
    revalidateSettings();
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "Settings could not be saved.") };
  }
}

export async function saveDeliveryRates(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = deliveryRatesSchema.parse(input);
    await dbTransaction(async (tx) => {
      for (const rate of data.rates) {
        await tx.deliveryRate.upsert({
          where: { state: rate.state },
          update: { fee: rate.fee },
          create: { state: rate.state, fee: rate.fee },
        });
      }
      await writeAdminAudit(tx, {
        adminId: session.user.id,
        action: "DELIVERY_RATES_UPDATED",
        entity: "DeliveryRate",
        entityId: "all",
        details: { count: data.rates.length },
      });
    });
    revalidateSettings();
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "Delivery fees could not be saved.") };
  }
}
