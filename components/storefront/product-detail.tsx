"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { GENDER_LABELS, STOCK_LABELS, type Gender, type StockStatus } from "@/lib/constants";
import { useCart } from "@/store/cart";
import { ProductMedia } from "@/components/storefront/product-media";
import { ProductPrice } from "@/components/storefront/product-price";
import { WishlistButton } from "@/components/storefront/wishlist-button";

export function ProductDetail({ product }: {
  product: {
    id: string;
    slug: string;
    name: string;
    description: string;
    price: number;
    compareAtPrice: number | null;
    gender: Gender | null;
    scentFamily: string;
    sizeMl: number;
    category: string;
    images: string[];
    stockStatus: StockStatus;
    stockQty: number;
  };
}) {
  const [active, setActive] = useState(0);
  const addItem = useCart((state) => state.addItem);
  const router = useRouter();
  const available = product.stockStatus === "IN_STOCK";
  const images = product.images.length > 0 ? product.images : [null];
  const current = images[active] ?? null;
  function add(openCart: boolean) {
    if (!available) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? null,
        sizeMl: product.sizeMl,
      },
      1,
      openCart,
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <div className="blush-wash relative aspect-[4/5] overflow-hidden rounded-3xl shadow-soft">
          <ProductMedia
            src={current}
            alt={`${product.name} perfume${product.sizeMl > 0 ? `, ${product.sizeMl}ml` : ""}`}
            sizes="(min-width: 1024px) 45vw, 100vw"
            preload
            fit="cover"
          />
        </div>
        {product.images.length > 1 ? (
          <div className="mt-3 grid grid-cols-4 gap-3">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setActive(index)}
                className={`relative aspect-square overflow-hidden rounded-2xl border-2 ${index === active ? "border-primary" : "border-transparent"}`}
                aria-label={`Show image ${index + 1} of ${product.name}`}
              >
                <ProductMedia src={image} alt="" sizes="120px" />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="lg:pt-6">
        <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">{product.category}</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">{product.name}</h1>
        <ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} className="mt-4 text-xl" />
        <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted">
          {product.sizeMl > 0 ? `${product.sizeMl}ml · ` : ""}
          {product.stockStatus === "IN_STOCK" ? `${product.stockQty} in stock` : STOCK_LABELS[product.stockStatus]}
        </p>
        {product.gender || product.scentFamily ? (
          <dl className="mt-5 flex flex-wrap gap-2 text-xs uppercase tracking-[0.14em]">
            {product.gender ? (
              <div className="rounded-full bg-blush px-4 py-2 text-plum">
                <dt className="sr-only">Gender</dt>
                <dd>{GENDER_LABELS[product.gender]}</dd>
              </div>
            ) : null}
            {product.scentFamily ? (
              <div className="rounded-full bg-blush px-4 py-2 text-plum">
                <dt className="sr-only">Scent family</dt>
                <dd>{product.scentFamily}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        <p className="mt-8 max-w-xl text-base leading-8 text-ink-soft">{product.description}</p>
        <div className="mt-10 grid gap-3">
          <button
            type="button"
            disabled={!available}
            onClick={() => {
              add(true);
              toast.success(`${product.name} added to your cart`);
            }}
            className="btn-primary h-12 text-sm disabled:opacity-40"
          >
            Add to cart
          </button>
          <button
            type="button"
            disabled={!available}
            onClick={() => {
              add(false);
              router.push("/checkout");
            }}
            className="h-12 rounded-full border border-plum text-sm font-medium text-plum transition hover:bg-plum hover:text-ivory disabled:opacity-40"
          >
            Buy now
          </button>
          <WishlistButton productId={product.id} name={product.name} variant="full" />
        </div>
      </div>
    </div>
  );
}
