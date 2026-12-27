"use server";

import { revalidatePath } from "next/cache";
import { revalidateCatalog } from "@/lib/cache-tags";
import { actionError, type ActionResult } from "@/lib/errors";
import {
  cancelOrder,
  confirmOrder as confirmOrderRecord,
  createManualOrder,
  deleteOrder as deleteOrderRecord,
  fulfillOrder,
  reviewTransferOrder,
} from "@/lib/orders";
import { requireAdmin } from "@/lib/require-admin";
import { manualOrderSchema, orderStatusSchema, transferReviewSchema } from "@/lib/validations/order";

export async function updateOrderStatus(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = orderStatusSchema.parse(input);
    const updated = await fulfillOrder(data.id, session.user.id);
    if (!updated) return { ok: false, error: "Only a paid order can be marked fulfilled." };
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The order could not be updated.") };
  }
}

export async function confirmAdminOrder(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = orderStatusSchema.pick({ id: true }).parse(input);
    const result = await confirmOrderRecord(data.id, session.user.id);
    if (!result.ok) return result;
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${data.id}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The order could not be confirmed.") };
  }
}

export async function deleteAdminOrder(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = orderStatusSchema.pick({ id: true }).parse(input);
    const deleted = await deleteOrderRecord(data.id, session.user.id);
    if (!deleted) return { ok: false, error: "That order is no longer available." };
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/customers");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The order could not be deleted.") };
  }
}

export async function cancelPendingOrder(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = orderStatusSchema.pick({ id: true }).parse(input);
    const cancelled = await cancelOrder(data.id, session.user.id);
    if (!cancelled) return { ok: false, error: "Only an unpaid order can be cancelled." };
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The order could not be cancelled.") };
  }
}

export async function reviewTransferPayment(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = transferReviewSchema.parse(input);
    const reviewed = await reviewTransferOrder(data.id, data.decision, session.user.id);
    if (!reviewed) {
      return { ok: false, error: "This transfer is no longer awaiting confirmation." };
    }
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The transfer could not be reviewed.") };
  }
}

export async function createManualSale(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  try {
    const data = manualOrderSchema.parse(input);
    const email = data.customerEmail?.trim() ?? "";
    if (email && !email.includes("@")) return { ok: false, error: "Enter a valid email." };
    await createManualOrder(
      {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: email,
        paymentMethod: data.paymentMethod,
        channel: data.channel,
        items: [{ productId: data.productId, quantity: data.quantity }],
      },
      session.user.id,
    );
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/customers");
    revalidateCatalog();
    revalidatePath("/shop");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: actionError(error, "The sale could not be saved.") };
  }
}
