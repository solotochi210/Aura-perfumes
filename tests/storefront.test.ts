import assert from "node:assert/strict";
import test from "node:test";
import { lagosDay, rotationIndex } from "@/lib/daily-rotation";
import { resolveStoredPrices, saleInfo } from "@/lib/pricing";
import { shopQuerySchema } from "@/lib/validations/order";
import { productFormSchema } from "@/lib/validations/product";
import {
  gallerySchema,
  heroSlidesSchema,
  newsletterSchema,
  scentOfDaySchema,
  searchSuggestionSchema,
  trackOrderSchema,
  unsubscribeSchema,
  wishlistIdsSchema,
} from "@/lib/validations/storefront";

test("sale pricing charges the sale price and keeps the regular price for comparison", () => {
  assert.deepEqual(resolveStoredPrices(50000, 40000), { price: 4_000_000, compareAtPrice: 5_000_000 });
  assert.deepEqual(resolveStoredPrices(50000, 0), { price: 5_000_000, compareAtPrice: null });
  assert.deepEqual(resolveStoredPrices(50000, undefined), { price: 5_000_000, compareAtPrice: null });
  assert.throws(() => resolveStoredPrices(50000, 50000));
  assert.throws(() => resolveStoredPrices(50000, 60000));
});

test("savings are shown only when the old price is genuinely higher", () => {
  assert.deepEqual(saleInfo(4_000_000, 5_000_000), { oldPrice: 5_000_000, savings: 1_000_000, percent: 20 });
  assert.equal(saleInfo(5_000_000, 5_000_000), null);
  assert.equal(saleInfo(5_000_000, 4_000_000), null);
  assert.equal(saleInfo(5_000_000, null), null);
  assert.equal(saleInfo(0, 5_000_000), null);
});

test("product gender and scent family stay optional", () => {
  const base = {
    name: "Test Perfume",
    description: "A perfume used only for validation tests.",
    priceNaira: 1000,
    costPriceNaira: 500,
    stockStatus: "IN_STOCK",
    stockQty: 1,
    images: [],
    category: "Brand",
    sizeMl: 100,
    featured: false,
  };
  const parsed = productFormSchema.parse(base);
  assert.equal(parsed.gender, undefined);
  assert.equal(parsed.scentFamily, undefined);
  assert.equal(productFormSchema.safeParse({ ...base, gender: "OTHER" }).success, false);
  assert.equal(productFormSchema.safeParse({ ...base, gender: "UNISEX", scentFamily: "Oud" }).success, true);
});

test("hero slides are limited to six unique perfumes", () => {
  assert.equal(heroSlidesSchema.safeParse({ productIds: ["a", "b", "c", "d", "e", "f"] }).success, true);
  assert.equal(heroSlidesSchema.safeParse({ productIds: ["a", "b", "c", "d", "e", "f", "g"] }).success, false);
  assert.equal(heroSlidesSchema.safeParse({ productIds: ["a", "a"] }).success, false);
});

test("gallery photos must come from an approved image host", () => {
  assert.equal(gallerySchema.safeParse({ images: ["https://res.cloudinary.com/demo/image/upload/a.jpg"] }).success, true);
  assert.equal(gallerySchema.safeParse({ images: ["https://example.com/a.jpg"] }).success, false);
  assert.equal(gallerySchema.safeParse({ images: ["http://res.cloudinary.com/demo/a.jpg"] }).success, false);
});

test("newsletter signups require consent and reject bots", () => {
  assert.equal(newsletterSchema.safeParse({ email: "fan@example.com", consent: true }).success, true);
  assert.equal(newsletterSchema.safeParse({ email: "fan@example.com", consent: false }).success, false);
  assert.equal(newsletterSchema.safeParse({ email: "fan@example.com", consent: true, website: "spam" }).success, false);
  assert.equal(unsubscribeSchema.safeParse({ email: "fan@example.com" }).success, true);
  assert.equal(unsubscribeSchema.safeParse({ token: "short" }).success, false);
});

test("order tracking needs both an order number and an email", () => {
  assert.equal(trackOrderSchema.safeParse({ orderNumber: "OJ-ABC123", email: "buyer@example.com" }).success, true);
  assert.equal(trackOrderSchema.safeParse({ orderNumber: "OJ-ABC123" }).success, false);
  assert.equal(trackOrderSchema.safeParse({ orderNumber: "", email: "buyer@example.com" }).success, false);
});

test("search, wishlist and shop filters validate their inputs", () => {
  assert.equal(searchSuggestionSchema.safeParse("o").success, false);
  assert.equal(searchSuggestionSchema.safeParse("oud").success, true);
  assert.equal(wishlistIdsSchema.safeParse(Array.from({ length: 61 }, (_, i) => `id${i}`)).success, false);
  assert.equal(shopQuerySchema.safeParse({ gender: "MEN", scent: "Oud", sale: "1" }).success, true);
});

test("Scent of the Day rotates once per Lagos day and accepts an automatic choice", () => {
  const morning = lagosDay(new Date("2026-12-28T00:30:00+01:00"));
  const night = lagosDay(new Date("2026-12-28T23:30:00+01:00"));
  const next = lagosDay(new Date("2026-12-29T00:00:00+01:00"));
  assert.equal(morning, night);
  assert.equal(next, morning + 1);
  assert.equal(rotationIndex(next, 5), (rotationIndex(morning, 5) + 1) % 5);
  assert.equal(rotationIndex(morning, 0), -1);
  assert.equal(scentOfDaySchema.safeParse({ productId: null }).success, true);
  assert.equal(scentOfDaySchema.safeParse({ productId: "abc" }).success, true);
  assert.equal(scentOfDaySchema.safeParse({ productId: "" }).success, false);
});
