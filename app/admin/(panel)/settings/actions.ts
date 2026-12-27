"use server";

import { revalidatePath } from "next/cache";
import { revalidateSettings } from "@/lib/cache-tags";
import { writeAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { actionError, type ActionResult } from "@/lib/errors";
import { requireAdmin } from "@/lib/require-admin";
import { settingsSchema } from "@/lib/validations/settings";

export async function saveSettings(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = settingsSchema.parse(input);
    await db.$transaction(async (tx) => {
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
