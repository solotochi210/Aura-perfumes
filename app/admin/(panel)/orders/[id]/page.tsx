import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { OrderActions } from "@/components/admin/order-actions";
import { OrderStatusControl } from "@/components/admin/order-status-control";
import { TransferReview } from "@/components/admin/transfer-review";
import { ORDER_STATUS_LABELS, PAYMENT_LABELS } from "@/lib/constants";
import { formatDateTime, formatNaira } from "@/lib/money";
import { getPublicSettings } from "@/lib/settings";
import { adminWhatsappMessage, telHref, whatsappHref } from "@/lib/whatsapp";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order, settings] = await Promise.all([
    db.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: { select: { name: true, sizeMl: true } } } },
        paymentAttempts: {
          orderBy: { createdAt: "desc" },
          select: { reference: true, status: true, amount: true, currency: true, createdAt: true },
        },
        paymentReceipts: {
          orderBy: { receivedAt: "desc" },
          select: {
            providerTransactionId: true,
            reference: true,
            amount: true,
            currency: true,
            status: true,
            receivedAt: true,
          },
        },
      },
    }),
    getPublicSettings(),
  ]);
  if (!order) notFound();

  const whatsapp = whatsappHref(
    order.customerPhone,
    adminWhatsappMessage({
      businessName: settings.businessName,
      customerName: order.customerName,
      publicRef: order.publicRef,
    }),
  );
  const call = telHref(order.customerPhone);
  const profit = order.items.reduce(
    (sum, item) => sum + (item.unitPrice - item.unitCost) * item.quantity,
    0,
  );

  return (
    <div className="max-w-3xl">
      <Link href="/admin/orders" className="text-xs uppercase tracking-[0.16em] text-brass-deep">
        All orders
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">{order.publicRef}</h1>
          <p className="mt-2 text-sm text-muted">{formatDateTime(order.createdAt)}</p>
        </div>
        <Badge>{ORDER_STATUS_LABELS[order.status]}</Badge>
      </div>
      <section className="mt-8 grid gap-2 text-sm">
        <p className="font-medium">{order.customerName}</p>
        <p>{order.customerPhone}</p>
        <p>{order.customerEmail}</p>
        <p className="text-muted">{PAYMENT_LABELS[order.paymentMethod]}</p>
        {order.deliveryState ? <p className="text-muted">{order.deliveryState}</p> : null}
        {order.deliveryAddress ? <p className="text-muted">{order.deliveryAddress}</p> : null}
      </section>
      {order.refundRequired ? (
        <p role="alert" className="mt-5 border border-danger/30 bg-danger/5 p-4 text-sm text-danger rounded-2xl">
          Duplicate or mismatched payment detected. Review the payment receipts and arrange a refund; do not fulfil twice.
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        {whatsapp ? (
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center border border-plum px-4 text-sm rounded-lg text-plum transition hover:bg-cream-deep"
          >
            Message on WhatsApp
          </a>
        ) : null}
        {call ? (
          <a href={call} className="inline-flex h-11 items-center border border-line px-4 text-sm rounded-lg transition hover:bg-cream-deep">
            Call
          </a>
        ) : null}
        <a
          href={`/admin/orders/${order.id}/pdf?kind=invoice`}
          className="inline-flex h-11 items-center border border-line px-4 text-sm rounded-lg transition hover:bg-cream-deep"
        >
          Invoice PDF
        </a>
        {order.status === "PAID" || order.status === "FULFILLED" ? (
          <a
            href={`/admin/orders/${order.id}/pdf?kind=receipt`}
            className="inline-flex h-11 items-center border border-line px-4 text-sm rounded-lg transition hover:bg-cream-deep"
          >
            Receipt PDF
          </a>
        ) : null}
      </div>
      <div className="mt-8">
        <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-muted">Available actions</p>
        <OrderActions
          id={order.id}
          status={order.status}
          paymentMethod={order.paymentMethod}
          redirectOnDelete
        />
        <div className="mt-3">
          <OrderStatusControl id={order.id} status={order.status} />
        </div>
        <p className="mt-2 text-xs text-muted">
          Confirm a transfer after the money arrives. The customer page, shop stock, and dashboard update together. Delete removes the order and restores stock when it was already taken.
        </p>
      </div>
      {order.status === "AWAITING_CONFIRMATION" && order.paymentMethod === "TRANSFER" ? (
        <TransferReview id={order.id} />
      ) : null}
      {order.paymentAttempts.length > 0 || order.paymentReceipts.length > 0 ? (
        <section className="mt-8 border-t border-line pt-6">
          <h2 className="font-serif text-2xl">Payment history</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {order.paymentAttempts.map((attempt) => (
              <li key={attempt.reference} className="flex flex-wrap justify-between gap-2 border-b border-line pb-3">
                <span>
                  Paystack attempt · {attempt.status} · {attempt.reference}
                  <span className="block text-xs text-muted">{formatDateTime(attempt.createdAt)}</span>
                </span>
                <span>{formatNaira(attempt.amount)} {attempt.currency}</span>
              </li>
            ))}
            {order.paymentReceipts.map((receipt) => (
              <li
                key={receipt.providerTransactionId}
                className={`flex flex-wrap justify-between gap-2 border-b border-line pb-3 ${receipt.status === "REFUND_REQUIRED" ? "text-danger" : ""}`}
              >
                <span>
                  Gateway receipt · {receipt.status} · {receipt.reference}
                  <span className="block text-xs text-muted">
                    Transaction {receipt.providerTransactionId} · {formatDateTime(receipt.receivedAt)}
                  </span>
                </span>
                <span>{formatNaira(receipt.amount)} {receipt.currency}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <ul className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4">
            <span>
              {item.product.name}
              {item.product.sizeMl > 0 ? ` · ${item.product.sizeMl}ml` : ""} × {item.quantity}
            </span>
            <span>{formatNaira(item.unitPrice * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
        <div className="flex justify-between">
          <span>Delivery</span>
          <span>{formatNaira(order.deliveryFee)}</span>
        </div>
        {order.giftCardDiscount > 0 ? (
          <div className="flex justify-between">
            <span>Gift card</span>
            <span>−{formatNaira(order.giftCardDiscount)}</span>
          </div>
        ) : null}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span>Total</span>
        <span className="font-serif text-3xl">{formatNaira(order.totalAmount)}</span>
      </div>
      <p className="mt-2 text-sm text-muted">Profit on this order {formatNaira(profit)}</p>
    </div>
  );
}
