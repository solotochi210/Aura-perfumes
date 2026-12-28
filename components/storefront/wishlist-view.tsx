"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadWishlist } from "@/app/(storefront)/actions";
import { ProductCard } from "@/components/storefront/product-card";
import type { PublicProduct } from "@/lib/catalog";
import { useCart, useCartHydrated } from "@/store/cart";

const EMPTY: string[] = [];

export function WishlistView() {
  const hydrated = useCartHydrated();
  const ids = useCart((state) => state.wishlist ?? EMPTY);
  const [products, setProducts] = useState<PublicProduct[] | null>(null);
  const [requested, setRequested] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const key = ids.join(",");
  const needsLoad = hydrated && ids.length > 0 && ids.some((id) => !requested.includes(id));

  useEffect(() => {
    if (!needsLoad) return;
    let cancelled = false;
    const batch = key.split(",");
    loadWishlist(batch)
      .then((rows) => {
        if (cancelled) return;
        setProducts(rows);
        setRequested(batch);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [needsLoad, key]);

  if (failed) {
    return <p className="py-16 text-center text-sm text-muted">Your wishlist could not be loaded. Please refresh.</p>;
  }

  if (!hydrated || needsLoad) {
    return <p className="py-16 text-center text-sm text-muted">Loading your wishlist.</p>;
  }

  const visible = (products ?? []).filter((product) => ids.includes(product.id));

  if (visible.length === 0) {
    return (
      <div className="border border-line px-6 py-16 text-center rounded-3xl bg-paper shadow-soft">
        <p className="font-serif text-3xl text-plum">Your wishlist is empty</p>
        <p className="mt-3 text-sm text-muted">Tap the heart on a perfume to save it on this device.</p>
        <Link href="/shop" className="btn-primary mt-8 inline-flex h-12 items-center px-6 text-sm">
          Shop perfumes
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {visible.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
