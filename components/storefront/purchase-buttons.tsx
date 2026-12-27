"use client";

import { toast } from "sonner";
import { useCart } from "@/store/cart";

export function PurchaseButtons({
  product,
  className,
}: {
  className?: string;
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
        aria-label={available ? `Add to cart: ${product.name}` : `Unavailable: ${product.name}`}
        className={
          className ??
          "h-11 border border-brass/40 px-2 text-[11px] uppercase tracking-[0.14em] text-ink transition duration-300 hover:border-brass hover:bg-brass hover:text-cream disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink sm:h-12 sm:text-xs"
        }
      >
        {available ? "Add to cart" : "Unavailable"}
      </button>
    </div>
  );
}
