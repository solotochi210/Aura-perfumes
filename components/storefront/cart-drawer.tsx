"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatNaira } from "@/lib/money";
import { cartSubtotal, useCart, useCartHydrated } from "@/store/cart";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ProductMedia } from "@/components/storefront/product-media";

export function CartLines() {
  const hydrated = useCartHydrated();
  const items = useCart((state) => state.items);
  const setQuantity = useCart((state) => state.setQuantity);
  const removeItem = useCart((state) => state.removeItem);

  if (!hydrated) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted">Loading your cart.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-serif text-3xl text-plum">Your cart is empty</p>
        <p className="mt-3 text-sm text-muted">Add a perfume from the shop to continue.</p>
        <Link href="/shop" className="btn-primary mt-8 inline-flex h-12 items-center px-6 text-sm">
          Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {items.map((item) => (
        <div key={item.productId} className="flex gap-4 border-b border-line pb-6">
          <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-cream-deep rounded-xl">
            <ProductMedia
              src={item.image}
              alt={`${item.name} perfume${item.sizeMl > 0 ? `, ${item.sizeMl}ml` : ""}`}
              sizes="80px"
            />
          </div>
          <div className="flex flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link href={`/product/${item.slug}`} className="font-serif text-xl font-semibold text-plum">
                  {item.name}
                </Link>
                {item.sizeMl > 0 ? (
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">{item.sizeMl}ml</p>
                ) : null}
              </div>
              <p className="text-sm">{formatNaira(item.price * item.quantity)}</p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center overflow-hidden rounded-full border border-line bg-paper text-plum">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center transition hover:bg-blush"
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => setQuantity(item.productId, item.quantity - 1)}
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-6 text-center text-sm">{item.quantity}</span>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center transition hover:bg-blush"
                  aria-label={`Increase ${item.name}`}
                  onClick={() => setQuantity(item.productId, item.quantity + 1)}
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={() => removeItem(item.productId)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs uppercase tracking-[0.18em] text-muted">Subtotal</span>
        <span className="font-serif text-2xl font-semibold text-plum">{formatNaira(cartSubtotal(items))}</span>
      </div>
    </div>
  );
}

export function CartCheckoutBar() {
  const hydrated = useCartHydrated();
  const items = useCart((state) => state.items);
  if (!hydrated || items.length === 0) return null;
  return (
    <Link href="/checkout" className="btn-primary mt-6 inline-flex h-12 w-full items-center justify-center text-sm">
      Checkout
    </Link>
  );
}

export function CartDrawer() {
  const hydrated = useCartHydrated();
  const isOpen = useCart((state) => state.isOpen);
  const open = useCart((state) => state.open);
  const close = useCart((state) => state.close);
  const items = useCart((state) => state.items);
  const visibleItems = hydrated ? items : [];

  return (
    <Sheet open={isOpen} onOpenChange={(next) => (next ? open() : close())}>
      <SheetContent aria-describedby={undefined}>
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <SheetTitle className="inline-flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden />
            Cart
          </SheetTitle>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <CartLines />
        </div>
        {visibleItems.length > 0 ? (
          <div className="grid gap-2 border-t border-line p-6">
            <Link
              href="/checkout"
              onClick={close}
              className="btn-primary inline-flex h-12 items-center justify-center text-sm"
            >
              Continue to checkout
            </Link>
            <Link
              href="/cart"
              onClick={close}
              className="inline-flex h-12 items-center justify-center border border-line text-sm rounded-full transition hover:bg-cream-deep"
            >
              Review cart
            </Link>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
