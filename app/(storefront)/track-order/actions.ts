"use server";

import { actionError } from "@/lib/errors";
import { findTrackedOrder } from "@/lib/order-tracking";
import { consumePublicRateLimit, getRequestIp } from "@/lib/rate-limit";
import { trackOrderSchema } from "@/lib/validations/storefront";

export async function trackOrder(input: unknown) {
  try {
    const data = trackOrderSchema.parse(input);
    const ip = await getRequestIp();
    const allowed =
      (await consumePublicRateLimit("track-order-ip", ip, 10)) &&
      (await consumePublicRateLimit(`track-order-ref:${data.orderNumber.toUpperCase()}`, "all", 10));
    if (!allowed) {
      return { ok: false as const, error: "Too many lookups. Please wait 15 minutes and try again." };
    }
    const order = await findTrackedOrder(data.orderNumber, data.email);
    if (!order) {
      return { ok: false as const, error: "We could not find an order with that number and email." };
    }
    return { ok: true as const, order };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "Order tracking is unavailable right now.") };
  }
}
