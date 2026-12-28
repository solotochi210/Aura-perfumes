import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/storefront/track-order-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Track your order",
  description: "Check the status of your Aurane order with your order number and email address.",
  path: "/track-order",
});

export default function TrackOrderPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:py-20">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Customer care</p>
      <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Track your order</h1>
      <p className="mt-4 mb-8 text-sm leading-7 text-ink-soft">
        Enter the order or receipt number from your confirmation email and the email address you used at checkout.
      </p>
      <TrackOrderForm />
    </div>
  );
}
