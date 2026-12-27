import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { sendNewsletterWelcome, sendOrderMailSafely } from "@/lib/email";

function newToken() {
  return randomBytes(24).toString("hex");
}

export async function subscribeToNewsletter(rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  const existing = await db.newsletterSubscriber.findUnique({ where: { email } });
  if (existing && !existing.unsubscribedAt) return { created: false as const };

  const token = newToken();
  if (existing) {
    await db.newsletterSubscriber.update({
      where: { id: existing.id },
      data: { unsubscribedAt: null, consentedAt: new Date(), unsubscribeToken: token },
    });
  } else {
    await db.newsletterSubscriber.create({ data: { email, unsubscribeToken: token } });
  }
  await sendOrderMailSafely(() => sendNewsletterWelcome(email, token));
  return { created: true as const, token };
}

export async function unsubscribeFromNewsletter(input: { token: string } | { email: string }) {
  const where =
    "token" in input
      ? { unsubscribeToken: input.token, unsubscribedAt: null }
      : { email: input.email.trim().toLowerCase(), unsubscribedAt: null };
  await db.newsletterSubscriber.updateMany({ where, data: { unsubscribedAt: new Date() } });
}

export async function listNewsletterSubscribers() {
  return db.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, email: true, consentedAt: true, unsubscribedAt: true },
  });
}
