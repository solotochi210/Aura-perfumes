"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { GENDER_LABELS, type Gender } from "@/lib/constants";
import { cn } from "@/lib/utils";

const fieldClass =
  "mt-2 h-12 w-full border border-field bg-cream px-3 text-base text-ink outline-none transition focus:border-brass sm:text-sm";
const labelClass = "text-[11px] uppercase tracking-[0.16em] text-muted";

export function ShopControls({
  brands,
  sizes,
  genders,
  scents,
  hasSale,
}: {
  brands: string[];
  sizes: number[];
  genders: Gender[];
  scents: string[];
  hasSale: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [gender, setGender] = useState(searchParams.get("gender") ?? "");
  const [scent, setScent] = useState(searchParams.get("scent") ?? "");
  const [size, setSize] = useState(searchParams.get("size") ?? "");
  const [min, setMin] = useState(searchParams.get("min") ?? "");
  const [max, setMax] = useState(searchParams.get("max") ?? "");
  const [sale, setSale] = useState(searchParams.get("sale") === "1");
  const incoming = searchParams.get("sort");
  const [sort, setSort] = useState(
    incoming === "price-asc" || incoming === "price-desc" || incoming === "newest" ? incoming : "brand",
  );
  const [expanded, setExpanded] = useState(false);
  const paramString = searchParams.toString();
  const [syncedParams, setSyncedParams] = useState(paramString);
  const [pushed, setPushed] = useState<string | null>(null);
  if (syncedParams !== paramString) {
    setSyncedParams(paramString);
    setPushed(null);
    const params = new URLSearchParams(paramString);
    const normalized = new URLSearchParams(paramString);
    normalized.delete("page");
    normalized.sort();
    if (normalized.toString() !== pushed) {
      const nextQ = params.get("q") ?? "";
      if (nextQ !== q.trim()) setQ(nextQ);
      setCategory(params.get("category") ?? "");
      setGender(params.get("gender") ?? "");
      setScent(params.get("scent") ?? "");
      setSize(params.get("size") ?? "");
      setMin(params.get("min") ?? "");
      setMax(params.get("max") ?? "");
      setSale(params.get("sale") === "1");
      setSort(incoming === "price-asc" || incoming === "price-desc" || incoming === "newest" ? incoming : "brand");
    }
  }
  const activeCount = [category, gender, scent, size, min, max, sale ? "1" : ""].filter(Boolean).length;

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = new URLSearchParams();
      if (q.trim()) next.set("q", q.trim());
      if (category) next.set("category", category);
      if (gender) next.set("gender", gender);
      if (scent) next.set("scent", scent);
      if (sale) next.set("sale", "1");
      if (size) next.set("size", size);
      if (min) next.set("min", min);
      if (max) next.set("max", max);
      if (sort && sort !== "brand") next.set("sort", sort);
      const current = new URLSearchParams(searchParams.toString());
      current.delete("page");
      if (current.get("sort") === "brand") current.delete("sort");
      next.sort();
      current.sort();
      const nextValue = next.toString();
      if (nextValue !== current.toString()) {
        setPushed(nextValue);
        router.replace(nextValue ? `/shop?${nextValue}` : "/shop", { scroll: false });
      }
    }, 300);
    return () => window.clearTimeout(handle);
  }, [q, category, gender, scent, sale, size, min, max, sort, router, searchParams]);

  return (
    <form
      className="mt-6 border border-line bg-paper p-4 sm:p-5 rounded-3xl shadow-soft"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Filter perfumes"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_14rem]">
        <label>
          <span className={labelClass}>Search</span>
          <input
            type="search"
            value={q}
            maxLength={80}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Name or brand"
            className={fieldClass}
          />
        </label>
        <label>
          <span className={labelClass}>Sort</span>
          <select aria-label="Sort" value={sort} onChange={(event) => setSort(event.target.value)} className={fieldClass}>
            <option value="brand">Brand</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="shop-filters"
        onClick={() => setExpanded((value) => !value)}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 border border-line text-xs uppercase tracking-[0.16em] md:hidden rounded-full transition hover:bg-cream-deep"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        {expanded ? "Hide filters" : "Filters"}
        {activeCount > 0 ? <span className="text-brass">({activeCount})</span> : null}
      </button>
      <div
        id="shop-filters"
        className={cn("mt-3 grid-cols-2 gap-3 lg:grid-cols-4", expanded ? "grid" : "hidden md:grid")}
      >
        <label>
          <span className={labelClass}>Brand</span>
          <select aria-label="Brand" value={category} onChange={(event) => setCategory(event.target.value)} className={fieldClass}>
            <option value="">All brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </label>
        {genders.length > 0 ? (
          <label>
            <span className={labelClass}>Gender</span>
            <select aria-label="Gender" value={gender} onChange={(event) => setGender(event.target.value)} className={fieldClass}>
              <option value="">All</option>
              {genders.map((value) => (
                <option key={value} value={value}>
                  {GENDER_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {scents.length > 0 ? (
          <label>
            <span className={labelClass}>Scent family</span>
            <select aria-label="Scent family" value={scent} onChange={(event) => setScent(event.target.value)} className={fieldClass}>
              <option value="">All</option>
              {scents.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label>
          <span className={labelClass}>Size</span>
          <select aria-label="Size" value={size} onChange={(event) => setSize(event.target.value)} className={fieldClass}>
            <option value="">All</option>
            {sizes.map((ml) => (
              <option key={ml} value={ml}>
                {ml}ml
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className={labelClass}>Min ₦</span>
          <input
            inputMode="numeric"
            value={min}
            onChange={(event) => setMin(event.target.value.replace(/[^\d]/g, "").slice(0, 7))}
            className={fieldClass}
          />
        </label>
        <label>
          <span className={labelClass}>Max ₦</span>
          <input
            inputMode="numeric"
            value={max}
            onChange={(event) => setMax(event.target.value.replace(/[^\d]/g, "").slice(0, 7))}
            className={fieldClass}
          />
        </label>
        {hasSale ? (
          <label className="flex min-h-12 items-center gap-3 self-end text-sm">
            <input
              type="checkbox"
              checked={sale}
              onChange={(event) => setSale(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            On sale
          </label>
        ) : null}
        {activeCount > 0 || q ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setCategory("");
              setGender("");
              setScent("");
              setSize("");
              setMin("");
              setMax("");
              setSale(false);
            }}
            className="h-12 justify-self-start self-end text-xs uppercase tracking-[0.16em] text-brass-deep underline underline-offset-4"
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </form>
  );
}
