"use server";

import { actionError } from "@/lib/errors";
import { db } from "@/lib/db";
import { sendEnquiryMail } from "@/lib/email";
import { consumePublicRateLimit, getRequestIp } from "@/lib/rate-limit";
import { enquirySchema } from "@/lib/validations/enquiry";

export async function sendEnquiry(input: unknown) {
  try {
    const parsed = enquirySchema.parse(input);
    if (parsed.website) {
      return { ok: true as const };
    }
    if (!(await consumePublicRateLimit("contact-enquiry", await getRequestIp(), 5))) {
      return { ok: false as const, error: "Too many messages. Please wait and try again." };
    }

    await db.enquiry.create({
      data: {
        name: parsed.name,
        email: parsed.email.trim().toLowerCase(),
        phone: parsed.phone,
        message: parsed.message,
      },
    });
    try {
      await sendEnquiryMail({
        name: parsed.name,
        email: parsed.email.trim().toLowerCase(),
        phone: parsed.phone,
        message: parsed.message,
      });
    } catch (error) {
      console.error("Enquiry email failed", error instanceof Error ? error.message : "unknown");
      return { ok: false as const, error: "Your message was saved, but the email notice could not be sent. Please email or call us." };
    }
    return { ok: true as const };
  } catch (error) {
    console.error("Enquiry failed", error instanceof Error ? error.message : "unknown");
    return { ok: false as const, error: actionError(error, "We could not send your message.") };
  }
}
