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
    await sendEnquiryMail({
      name: parsed.name,
      email: parsed.email.trim().toLowerCase(),
      phone: parsed.phone,
      message: parsed.message,
    });
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: actionError(error, "We could not send your message.") };
  }
}
