"use server";

import { revalidatePath } from "next/cache";
import { actionError } from "@/lib/errors";
import { subscribeToNewsletter, unsubscribeFromNewsletter } from "@/lib/newsletter";
import { consumePublicRateLimit, getRequestIp } from "@/lib/rate-limit";
import { newsletterSchema, unsubscribeSchema } from "@/lib/validations/storefront";

export async function subscribeNewsletter(input: unknown) {
  try {
    const data = newsletterSchema.parse(input);
    if (!(await consumePublicRateLimit("newsletter-subscribe", await getRequestIp(), 5))) {
      return { ok: false as const, error: "Too many attempts. Please wait and try again." };
    }
    const result = await subscribeToNewsletter(data.email);
    revalidatePath("/admin/storefront");
    return {
      ok: true as const,
      unsubscribeHref: result.created ? `/newsletter/unsubscribe?token=${result.token}` : "/newsletter/unsubscribe",
    };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "We could not subscribe you right now.") };
  }
}

export async function unsubscribeNewsletter(input: unknown) {
  try {
    const parsed = unsubscribeSchema.safeParse(input);
    if (!parsed.success) return { ok: false as const, error: "Enter a valid email address." };
    if (!(await consumePublicRateLimit("newsletter-unsubscribe", await getRequestIp(), 8))) {
      return { ok: false as const, error: "Too many attempts. Please wait and try again." };
    }
    await unsubscribeFromNewsletter(parsed.data);
    revalidatePath("/admin/storefront");
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "We could not unsubscribe you right now.") };
  }
}
