import type { Metadata } from "next";
import { CartCheckoutBar, CartLines } from "@/components/storefront/cart-drawer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review items in your cart before checkout.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/cart" },
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="mb-8 font-serif text-5xl">Your cart</h1>
      <CartLines />
      <CartCheckoutBar />
    </div>
  );
}
