import { Resend } from "resend";
import { formatNaira } from "@/lib/money";
import { perfumeReceiptName, perfumeReceiptSummary } from "@/lib/receipt";
import { getSiteUrl } from "@/lib/utils";
import type { PaymentMethod } from "@/lib/constants";

export type MailOrder = {
  id: string;
  publicRef: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  totalAmount: number;
  deliveryFee?: number;
  giftCardDiscount?: number;
  paymentMethod: PaymentMethod;
  items: { name: string; sizeMl: number; quantity: number; unitPrice: number }[];
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function itemRows(order: MailOrder) {
  return order.items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #ecd6d6;">${escapeHtml(perfumeReceiptName(item))} × ${item.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #ecd6d6;text-align:right;">${escapeHtml(formatNaira(item.unitPrice * item.quantity))}</td></tr>`,
    )
    .join("");
}

function totalRows(order: MailOrder) {
  return [
    order.deliveryFee
      ? `<tr><td style="padding-top:8px;">Delivery</td><td style="padding-top:8px;text-align:right;">${escapeHtml(formatNaira(order.deliveryFee))}</td></tr>`
      : "",
    order.giftCardDiscount
      ? `<tr><td style="padding-top:8px;">Gift card</td><td style="padding-top:8px;text-align:right;">−${escapeHtml(formatNaira(order.giftCardDiscount))}</td></tr>`
      : "",
  ].join("");
}

function shell(title: string, body: string) {
  return `<div style="background:#fbe4e1;padding:32px;font-family:Georgia,serif;color:#2a1b26;"><div style="max-width:560px;margin:0 auto;background:#fff9f2;padding:32px;border-radius:20px;border-top:4px solid #c9a227;"><p style="letter-spacing:0.28em;text-transform:uppercase;font-size:11px;font-family:Arial,sans-serif;color:#9c2e52;">Aurane</p><h1 style="color:#4a1942;font-weight:500;font-size:32px;margin:8px 0 24px;">${escapeHtml(title)}</h1>${body}</div></div>`;
}

async function send(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from || !to) {
    throw new Error("Email is not configured.");
  }
  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from,
    to,
    subject,
    html,
  });
  if (result.error) {
    throw new Error(result.error.message || "Email could not be sent.");
  }
}

export async function sendOrderConfirmation(order: MailOrder, invoiceNumber?: string) {
  const url = `${getSiteUrl()}/order/${order.id}`;
  const pendingTransfer = order.paymentMethod === "TRANSFER";
  const title = pendingTransfer ? "Pending payment" : "Complete your payment";
  const intro = pendingTransfer
    ? `Thank you, ${escapeHtml(order.customerName)}. We saved a pending payment <strong>${escapeHtml(order.publicRef)}</strong>. Transfer the exact amount and use “I have paid”. This becomes an order only after we confirm the money arrived.`
    : `Thank you, ${escapeHtml(order.customerName)}. We have your checkout <strong>${escapeHtml(order.publicRef)}</strong>${invoiceNumber ? `. Invoice <strong>${escapeHtml(invoiceNumber)}</strong>` : ""}. Complete Paystack payment so we can confirm the order.`;
  const html = shell(
    title,
    `<p style="font-family:Arial,sans-serif;line-height:1.6;">${intro}</p><table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;">${itemRows(order)}${totalRows(order)}<tr><td style="padding-top:16px;"><strong>Total</strong></td><td style="padding-top:16px;text-align:right;"><strong>${escapeHtml(formatNaira(order.totalAmount))}</strong></td></tr></table><p style="font-family:Arial,sans-serif;"><a href="${url}" style="color:#9c2e52;">View payment details</a></p>`,
  );
  await send(
    order.customerEmail,
    pendingTransfer ? `Pending payment ${order.publicRef} · Aurane` : `Checkout ${order.publicRef} · Aurane`,
    html,
  );
}

export async function sendTransferNoticeReceived(order: MailOrder) {
  const url = `${getSiteUrl()}/order/${order.id}`;
  const html = shell(
    "Transfer notice received",
    `<p style="font-family:Arial,sans-serif;line-height:1.6;">Thank you, ${escapeHtml(order.customerName)}. We received your notice for pending payment <strong>${escapeHtml(order.publicRef)}</strong>. We will confirm after the money arrives. This is not an order until then.</p><p style="font-family:Arial,sans-serif;"><a href="${url}" style="color:#9c2e52;">View payment details</a></p>`,
  );
  await send(order.customerEmail, `Transfer notice ${order.publicRef} · Aurane`, html);
}

export async function sendPaidReceipt(order: MailOrder, receiptNumber?: string) {
  const url = `${getSiteUrl()}/order/${order.id}`;
  const perfumes = perfumeReceiptSummary(order.items);
  const html = shell(
    "Your receipt",
    `<p style="font-family:Arial,sans-serif;line-height:1.6;">Thank you, ${escapeHtml(order.customerName)}. Payment for <strong>${escapeHtml(perfumes)}</strong> is confirmed${receiptNumber ? `. Receipt <strong>${escapeHtml(receiptNumber)}</strong>` : ""}. Your order is now accepted.</p><table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;">${itemRows(order)}${totalRows(order)}<tr><td style="padding-top:16px;"><strong>Total</strong></td><td style="padding-top:16px;text-align:right;"><strong>${escapeHtml(formatNaira(order.totalAmount))}</strong></td></tr></table><p style="font-family:Arial,sans-serif;"><a href="${url}" style="color:#9c2e52;">View your order</a></p>`,
  );
  await send(order.customerEmail, `Receipt ${perfumes} · Aurane`, html);
}

export async function notifyAdminOfOrder(order: MailOrder, note: string) {
  const to = process.env.ADMIN_EMAIL;
  if (!to) return;
  const html = shell(
    note,
    `<p style="font-family:Arial,sans-serif;line-height:1.6;">${escapeHtml(order.customerName)} · ${escapeHtml(order.customerPhone)} · ${escapeHtml(order.customerEmail)}</p><p style="font-family:Arial,sans-serif;">${escapeHtml(order.publicRef)} · ${escapeHtml(formatNaira(order.totalAmount))} · ${escapeHtml(order.paymentMethod)}</p><table style="width:100%;font-family:Arial,sans-serif;font-size:14px;">${itemRows(order)}</table>`,
  );
  await send(to, `${note}: ${order.publicRef}`, html);
}

export async function sendMarketingEmail(to: string, subject: string, message: string) {
  const html = shell(
    subject,
    `<p style="font-family:Arial,sans-serif;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</p>`,
  );
  await send(to, subject, html);
}

export async function sendNewsletterWelcome(to: string, token: string) {
  const unsubscribe = `${getSiteUrl()}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
  const html = shell(
    "Welcome to Aurane",
    `<p style="font-family:Arial,sans-serif;line-height:1.6;">Thank you for joining the Aurane newsletter. We will send you news about new arrivals and offers.</p><p style="font-family:Arial,sans-serif;font-size:13px;"><a href="${unsubscribe}" style="color:#9c2e52;">Unsubscribe</a></p>`,
  );
  await send(to, "Welcome to the Aurane newsletter", html);
}

export async function sendOrderMailSafely(task: () => Promise<void>) {
  try {
    await task();
  } catch (error) {
    console.error("Email failed", error);
  }
}
