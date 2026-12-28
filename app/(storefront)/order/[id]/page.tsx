import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { TransferPaymentReport } from "@/components/storefront/transfer-payment-report";
import { OrderPaidCleanup } from "@/components/storefront/order-paid-cleanup";
import { OrderStatusRefresh } from "@/components/storefront/order-status-refresh";
import { CUSTOMER_ORDER_STATUS_LABELS, PAYMENT_LABELS, type OrderStatus } from "@/lib/constants";
import { formatDateTime, formatNaira } from "@/lib/money";
import { perfumeReceiptName, perfumeReceiptNames } from "@/lib/receipt";
import { failPaystackByReference, getPublicOrder, markPaidByReference } from "@/lib/orders";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { getPublicSettings } from "@/lib/settings";
import { whatsappHref } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your order",
  description: "View the payment and status details for your Aurane order.",
  robots: { index: false, follow: false },
};

const tone: Record<OrderStatus, "warning" | "success" | "default" | "danger"> = {
  PENDING: "warning",
  AWAITING_CONFIRMATION: "warning",
  PAID: "success",
  FULFILLED: "success",
  TRANSFER_REJECTED: "danger",
  CANCELLED: "danger",
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query, settings] = await Promise.all([params, searchParams, getPublicSettings()]);
  let order = await getPublicOrder(id);
  if (!order) notFound();

  const callbackReference = Array.isArray(query.reference) ? query.reference[0] : query.reference;
  if (
    order.status === "PENDING" &&
    order.paymentMethod === "PAYSTACK" &&
    order.paystackRef &&
    callbackReference === order.paystackRef
  ) {
    try {
      const verified = await verifyPaystackTransaction(order.paystackRef);
      if (
        verified?.reference === order.paystackRef &&
        verified.status === "success" &&
        Number.isSafeInteger(verified.id) &&
        verified.id > 0
      ) {
        await markPaidByReference(
          verified.reference,
          verified.amount,
          verified.currency,
          String(verified.id),
        );
        order = (await getPublicOrder(id)) ?? order;
      } else if (
        verified?.reference === order.paystackRef &&
        (verified.status === "failed" || verified.status === "abandoned")
      ) {
        await failPaystackByReference(order.paystackRef);
        order = (await getPublicOrder(id)) ?? order;
      }
    } catch (error) {
      console.error("Paystack callback verification failed", error);
    }
  }

  const confirmed = order.status === "PAID" || order.status === "FULFILLED";
  const perfumeNames = perfumeReceiptNames(order.items);
  const support = whatsappHref(
    settings.whatsappNumber,
    confirmed
      ? `Hello ${settings.businessName}, I need help with my receipt for ${perfumeNames.join(", ")}.`
      : `Hello ${settings.businessName}, I need help with order ${order.publicRef}.`,
  );
  const nextStep =
    order.status === "PENDING" && order.paymentMethod === "TRANSFER"
      ? "This is a pending payment, not an order yet. Send the exact amount to the account below, then use “I have paid”."
      : order.status === "AWAITING_CONFIRMATION"
        ? "Your transfer notice has been received. This becomes an order only after we confirm the money arrived."
        : order.status === "TRANSFER_REJECTED"
          ? "The transfer could not be confirmed. Contact us before starting another payment."
          : order.status === "PAID" || order.status === "FULFILLED"
            ? "Your order has been confirmed."
            : order.status === "CANCELLED"
              ? "This payment is cancelled and will not be fulfilled."
              : "We are waiting for payment confirmation.";

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <OrderStatusRefresh active={order.status === "PENDING" || order.status === "AWAITING_CONFIRMATION"} />
      {order.status === "PAID" || order.status === "FULFILLED" ? <OrderPaidCleanup /> : null}
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">
        {confirmed ? "Receipt" : `Payment ${order.publicRef}`}
      </p>
      <h1 className="mt-3 font-serif text-5xl">Thank you, {order.customerName}.</h1>
      {confirmed ? (
        <ul className="mt-6 space-y-2">
          {perfumeNames.map((name, index) => (
            <li key={`${name}-${index}`} className="font-serif text-3xl text-plum">
              {name}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-2">
        <Badge tone={tone[order.status]}>{CUSTOMER_ORDER_STATUS_LABELS[order.status]}</Badge>
        <Badge>{PAYMENT_LABELS[order.paymentMethod]}</Badge>
      </div>
      <p className="mt-6 text-sm leading-7 text-ink-soft">{nextStep}</p>
      <p className="mt-2 text-xs text-muted">{formatDateTime(order.createdAt)}</p>
      {order.refundRequired ? (
        <p role="alert" className="mt-5 border border-danger/30 bg-danger/5 p-4 text-sm leading-6 text-danger rounded-2xl">
          An additional or mismatched payment was detected. This order is flagged for refund review and will not be fulfilled more than once.
        </p>
      ) : null}
      <ul className="panel mt-10 space-y-4 p-6 text-sm">
        {order.items.map((item, index) => (
          <li key={`${item.name}-${index}`} className="flex justify-between gap-4">
            <span>
              {perfumeReceiptName(item)} × {item.quantity}
            </span>
            <span>{formatNaira(item.unitPrice * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
        <div className="flex justify-between gap-4 text-muted">
          <span>Delivery</span>
          <span>{formatNaira(order.deliveryFee)}</span>
        </div>
        {order.giftCardDiscount > 0 ? (
          <div className="flex justify-between gap-4 text-muted">
            <span>Gift card</span>
            <span>−{formatNaira(order.giftCardDiscount)}</span>
          </div>
        ) : null}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.16em] text-muted">Total</span>
        <span className="font-serif text-3xl text-plum">{formatNaira(order.totalAmount)}</span>
      </div>
      {order.paymentMethod === "TRANSFER" &&
      (order.status === "PENDING" || order.status === "AWAITING_CONFIRMATION") &&
      settings.accountNumber ? (
        <section className="mt-8 border border-brass/40 bg-paper p-5 text-sm leading-7 rounded-3xl shadow-soft">
          <p className="text-xs uppercase tracking-[0.18em] text-brass-deep">Bank transfer</p>
          <p className="mt-3">{settings.bankName}</p>
          <p>{settings.accountName}</p>
          <p className="font-medium">{settings.accountNumber}</p>
          <p className="mt-2">Amount: <strong>{formatNaira(order.totalAmount)}</strong></p>
          <p>Reference: <strong>{order.publicRef}</strong></p>
          <p className="mt-2 text-muted">Use this reference as the transfer narration.</p>
          {order.status === "PENDING" ? <TransferPaymentReport orderId={order.id} /> : null}
        </section>
      ) : null}
      {support ? (
        <a
          href={support}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex h-12 items-center border border-plum px-5 text-sm rounded-full text-plum transition hover:bg-cream-deep"
        >
          Contact support on WhatsApp
        </a>
      ) : null}
      <Link href="/shop" className="mt-10 inline-flex h-12 items-center border border-plum px-6 text-sm rounded-full text-plum transition hover:bg-cream-deep">
        Continue browsing
      </Link>
    </div>
  );
}
