"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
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
  const [added, setAdded] = useState(false);
  const available = product.stockStatus === "IN_STOCK";

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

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
    setAdded(true);
    toast.success(`${product.name} added to your cart`);
  }

  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={add}
        disabled={!available}
        aria-label={available ? `Add to cart: ${product.name}` : `Unavailable: ${product.name}`}
        className={cn(
          "inline-flex h-11 items-center justify-center gap-1.5 px-3 text-xs sm:h-12 sm:text-sm",
          available ? "btn-primary" : "rounded-full border border-line bg-cream text-muted",
          added && "cart-pop",
          className,
        )}
      >
        {available ? (
          added ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <ShoppingBag className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden />
          )
        ) : null}
        {!available ? "Unavailable" : added ? "Added" : "Add to cart"}
      </button>
    </div>
  );
}
