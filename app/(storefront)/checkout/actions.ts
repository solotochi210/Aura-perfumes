"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { actionError } from "@/lib/errors";
import { notifyAdminOfOrder, sendOrderMailSafely } from "@/lib/email";
import { createPendingOrder, getCheckoutQuote, reportTransferPaid } from "@/lib/orders";
import { consumePublicRateLimit, getRequestIp } from "@/lib/rate-limit";
import { getPublicSettings } from "@/lib/settings";
import { checkoutQuoteSchema, checkoutSchema } from "@/lib/validations/checkout";

export async function quoteCheckout(input: unknown) {
  try {
    const parsed = checkoutQuoteSchema.parse(input);
    return { ok: true as const, quote: await getCheckoutQuote(parsed) };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "We could not calculate the order total.") };
  }
}

export async function placeTransferOrder(input: unknown) {
  try {
    const parsed = checkoutSchema.parse(input);
    if (parsed.paymentMethod !== "TRANSFER") {
      return { ok: false as const, error: "Choose bank transfer to continue." };
    }
    if (!(await consumePublicRateLimit("checkout-transfer", await getRequestIp(), 10))) {
      return { ok: false as const, error: "Too many checkout attempts. Please wait and try again." };
    }

    const settings = await getPublicSettings();
    if (!settings.bankName.trim() || !settings.accountName.trim() || !settings.accountNumber.trim()) {
      return { ok: false as const, error: "Bank transfer is not configured. Please contact us." };
    }

    const { placed, created } = await createPendingOrder(parsed);
    if (created) {
      await sendOrderMailSafely(() => notifyAdminOfOrder(placed, "Pending bank transfer payment"));
    }
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { ok: true as const, orderId: placed.id };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "We could not save this pending payment.") };
  }
}

export async function reportTransferPaidAction(input: unknown) {
  try {
    const parsed = z.object({ orderId: z.string().min(1) }).safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "This payment could not be updated." };
    }
    if (!(await consumePublicRateLimit("transfer-report", await getRequestIp(), 8))) {
      return { ok: false as const, error: "Too many requests. Please wait and try again." };
    }
    const result = await reportTransferPaid(parsed.data.orderId);
    if (!result.ok) {
      return { ok: false as const, error: "This pending payment is no longer awaiting a transfer." };
    }
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "We could not update this transfer.") };
  }
}
