"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useCart, useCartHydrated } from "@/store/cart";

export function WishlistButton({
  productId,
  name,
  variant = "icon",
  className,
}: {
  productId: string;
  name: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const hydrated = useCartHydrated();
  const stored = useCart((state) => state.wishlist?.includes(productId) ?? false);
  const toggle = useCart((state) => state.toggleWishlist);
  const saved = hydrated && stored;

  function onClick() {
    const added = toggle(productId);
    toast.success(added ? `${name} saved to your wishlist` : `${name} removed from your wishlist`);
  }

  const icon = <Heart className={cn("h-4 w-4", saved && "fill-brass text-brass")} aria-hidden />;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper text-sm transition hover:border-brass",
          className,
        )}
      >
        {icon}
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper/95 text-plum shadow-soft transition duration-300 hover:scale-110 hover:text-brass",
        className,
      )}
    >
      {icon}
    </button>
  );
}
