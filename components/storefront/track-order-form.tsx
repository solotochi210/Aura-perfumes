"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trackOrder } from "@/app/(storefront)/track-order/actions";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAYMENT_LABELS, type OrderStatus } from "@/lib/constants";
import { formatDateTime, formatNaira } from "@/lib/money";
import type { TrackedOrder } from "@/lib/order-tracking";
import { cn } from "@/lib/utils";
import { trackOrderSchema, type TrackOrderInput } from "@/lib/validations/storefront";

const statusCopy: Record<OrderStatus, { label: string; detail: string; step: number }> = {
  PENDING: { label: "Awaiting payment", detail: "We have not received payment yet.", step: 0 },
  AWAITING_CONFIRMATION: {
    label: "Awaiting confirmation",
    detail: "We received your transfer notice and are checking the payment.",
    step: 0,
  },
  PAID: { label: "Confirmed", detail: "Your payment is confirmed and your order is being prepared.", step: 1 },
  FULFILLED: { label: "Fulfilled", detail: "Your order has been fulfilled.", step: 2 },
  TRANSFER_REJECTED: { label: "Transfer rejected", detail: "We could not confirm this transfer.", step: -1 },
  CANCELLED: { label: "Cancelled", detail: "This order was cancelled.", step: -1 },
};

const steps = ["Received", "Confirmed", "Fulfilled"];

export function TrackOrderForm() {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const form = useForm<TrackOrderInput>({
    resolver: zodResolver(trackOrderSchema),
    defaultValues: { orderNumber: "", email: "" },
  });

  async function onSubmit(values: TrackOrderInput) {
    setError("");
    setOrder(null);
    const result = await trackOrder(values);
    if (result.ok) setOrder(result.order);
    else setError(result.error);
  }

  const copy = order ? statusCopy[order.status] : null;

  return (
    <div className="space-y-8">
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-4 border border-line bg-paper p-6 rounded-3xl shadow-soft">
        <div>
          <Label htmlFor="track-number">Order number</Label>
          <Input
            id="track-number"
            className="mt-2 bg-cream uppercase placeholder:normal-case"
            placeholder="Order or receipt number"
            autoComplete="off"
            {...form.register("orderNumber")}
          />
          {form.formState.errors.orderNumber ? (
            <p className="mt-1 text-xs text-danger">{form.formState.errors.orderNumber.message}</p>
          ) : null}
        </div>
        <div>
          <Label htmlFor="track-email">Email</Label>
          <Input id="track-email" type="email" autoComplete="email" className="mt-2 bg-cream" {...form.register("email")} />
          {form.formState.errors.email ? (
            <p className="mt-1 text-xs text-danger">{form.formState.errors.email.message}</p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="btn-primary h-12 text-xs font-medium uppercase tracking-[0.16em] disabled:opacity-50"
        >
          {form.formState.isSubmitting ? "Checking" : "Track order"}
        </button>
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
      </form>

      {order && copy ? (
        <section aria-live="polite" className="border border-brass/30 bg-paper p-6 rounded-3xl shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl">{order.publicRef}</h2>
            <Badge>{copy.label}</Badge>
          </div>
          <p className="mt-3 text-sm leading-6 text-ink-soft">{copy.detail}</p>
          {copy.step >= 0 ? (
            <ol className="mt-6 grid grid-cols-3 gap-2">
              {steps.map((step, index) => (
                <li key={step} aria-current={index === copy.step ? "step" : undefined}>
                  <span className={cn("block h-1.5 rounded-full", index <= copy.step ? "bg-brass" : "bg-line")} />
                  <span
                    className={cn(
                      "mt-2 block text-[11px] uppercase tracking-[0.12em]",
                      index <= copy.step ? "text-ink" : "text-muted",
                    )}
                  >
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
          <ul className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
            {order.items.map((item, index) => (
              <li key={`${item.name}-${index}`}>
                {item.name} × {item.quantity}
              </li>
            ))}
          </ul>
          <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-sm text-ink-soft sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted">Total</dt>
              <dd>{formatNaira(order.totalAmount)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Payment</dt>
              <dd>{PAYMENT_LABELS[order.paymentMethod]}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Placed</dt>
              <dd>{formatDateTime(new Date(order.createdAt))}</dd>
            </div>
            {order.deliveryState ? (
              <div>
                <dt className="text-xs text-muted">Delivery state</dt>
                <dd>{order.deliveryState}</dd>
              </div>
            ) : null}
          </dl>
        </section>
      ) : null}
    </div>
  );
}
