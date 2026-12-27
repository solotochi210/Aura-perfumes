import type { Metadata } from "next";
import { CheckoutForm } from "@/components/storefront/checkout-form";
import { getPublicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter delivery details and pay securely.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/checkout" },
};

export default async function CheckoutPage() {
  const settings = await getPublicSettings();
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <CheckoutForm settings={settings} paystackEnabled={Boolean(process.env.PAYSTACK_SECRET_KEY)} />
    </div>
  );
}
