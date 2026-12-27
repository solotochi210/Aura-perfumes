import { nairaToKobo } from "@/lib/money";

export type SaleInfo = {
  oldPrice: number;
  savings: number;
  percent: number;
};

export function saleInfo(price: number, compareAtPrice: number | null | undefined): SaleInfo | null {
  if (!compareAtPrice || compareAtPrice <= price || price <= 0) return null;
  const savings = compareAtPrice - price;
  return {
    oldPrice: compareAtPrice,
    savings,
    percent: Math.round((savings / compareAtPrice) * 100),
  };
}

/** Stores the charged amount in `price` so checkout, sorting, and filters all use the sale price. */
export function resolveStoredPrices(regularNaira: number, saleNaira: number | null | undefined) {
  const regular = nairaToKobo(regularNaira);
  if (!saleNaira) return { price: regular, compareAtPrice: null };
  const sale = nairaToKobo(saleNaira);
  if (sale >= regular) throw new Error("Sale price must be lower than the regular price.");
  return { price: sale, compareAtPrice: regular };
}
