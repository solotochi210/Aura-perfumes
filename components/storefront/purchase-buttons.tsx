"use client";

import { toast } from "sonner";
import { useCart } from "@/store/cart";

export function PurchaseButtons({
  product,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    sizeMl: number;
    images: string[];
    stockStatus: "IN_STOCK" | "SOLD" | "OUT_OF_STOCK";
  };
}) {
  const addItem = useCart((state) => state.addItem);
  const available = product.stockStatus === "IN_STOCK";

  function add() {
    if (!available) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? null,
      sizeMl: product.sizeMl,
    });
    toast.success(`${product.name} added to your cart`);
  }

  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={add}
        disabled={!available}
        className="h-12 bg-ink text-sm text-cream transition hover:bg-ink-soft disabled:opacity-40"
      >
        Add to cart
      </button>
    </div>
  );
}
