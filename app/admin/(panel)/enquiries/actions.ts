"use server";

import { revalidatePath } from "next/cache";
import { writeAdminAudit } from "@/lib/admin-audit";
import { db, dbTransaction } from "@/lib/db";
import { actionError, type ActionResult } from "@/lib/errors";
import { requireAdmin } from "@/lib/require-admin";
import { enquiryIdSchema } from "@/lib/validations/enquiry";

function refreshEnquiries() {
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
}

export async function confirmEnquiry(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const { id } = enquiryIdSchema.parse(input);
    const enquiry = await db.enquiry.findUnique({
      where: { id },
      select: { id: true, confirmedAt: true },
    });
    if (!enquiry) return { ok: false, error: "That message is no longer available." };
    if (enquiry.confirmedAt) return { ok: true };

    await dbTransaction(async (tx) => {
      await tx.enquiry.update({
        where: { id },
        data: { confirmedAt: new Date() },
      });
      await writeAdminAudit(tx, {
        adminId: session.user.id,
        action: "ENQUIRY_CONFIRMED",
        entity: "Enquiry",
        entityId: id,
      });
    });
    refreshEnquiries();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The message could not be confirmed.") };
  }
}

export async function deleteEnquiry(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const { id } = enquiryIdSchema.parse(input);
    const enquiry = await db.enquiry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!enquiry) return { ok: false, error: "That message is no longer available." };

    await dbTransaction(async (tx) => {
      await tx.enquiry.delete({ where: { id } });
      await writeAdminAudit(tx, {
        adminId: session.user.id,
        action: "ENQUIRY_DELETED",
        entity: "Enquiry",
        entityId: id,
      });
    });
    refreshEnquiries();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The message could not be deleted.") };
  }
}
