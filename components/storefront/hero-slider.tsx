"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { PublicProduct } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { ProductMedia } from "@/components/storefront/product-media";
import { ProductPrice } from "@/components/storefront/product-price";
import { PurchaseButtons } from "@/components/storefront/purchase-buttons";

const AUTOPLAY_MS = 5000;
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
}

export type HeroSlideProduct = Omit<PublicProduct, "description" | "createdAt" | "gender" | "scentFamily" | "featured" | "stockQty">;

export function HeroSlider({ slides }: { slides: HeroSlideProduct[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loaded, setLoaded] = useState<number[]>([0]);
  const reducedMotion = useReducedMotion();
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const count = slides.length;
  const playing = count > 1 && !paused && !hovered && !focused && !reducedMotion;

  function goTo(next: number) {
    const target = (next + count) % count;
    setIndex(target);
    setLoaded((current) => (current.includes(target) ? current : [...current, target]));
  }

  useEffect(() => {
    if (!playing) return;
    const next = (index + 1) % count;
    const warm = window.setTimeout(() => {
      setLoaded((current) => (current.includes(next) ? current : [...current, next]));
    }, AUTOPLAY_MS - 2000);
    const timer = window.setTimeout(() => {
      setIndex(next);
      setLoaded((current) => (current.includes(next) ? current : [...current, next]));
    }, AUTOPLAY_MS);
    return () => {
      window.clearTimeout(warm);
      window.clearTimeout(timer);
    };
  }, [playing, index, count]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    swipeStart.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || count < 2) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      goTo(index + (dx < 0 ? 1 : -1));
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Top perfumes"
      className="relative overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_70%_30%,#231d14_0%,#0c0b09_62%)]"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHovered(false);
      }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-6 sm:px-6 lg:px-8 lg:py-10">
        <div
          className="grid touch-pan-y"
          aria-live={playing ? "off" : "polite"}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
        >
          {slides.map((slide, slideIndex) => {
            const active = slideIndex === index;
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} of ${count}`}
                aria-hidden={!active}
                inert={!active}
                className={cn(
                  "col-start-1 row-start-1 grid content-start items-center gap-5 transition-[opacity,visibility] duration-700 ease-out md:grid-cols-2 md:content-center md:gap-12",
                  active ? "visible z-10 opacity-100" : "pointer-events-none invisible opacity-0",
                )}
              >
                <Link
                  href={`/product/${slide.slug}`}
                  prefetch={false}
                  tabIndex={-1}
                  aria-hidden
                  className="relative mx-auto block aspect-square w-full max-w-[18rem] overflow-hidden border border-brass/20 bg-cream-deep sm:max-w-sm md:order-2 md:max-w-[min(100%,60vh)]"
                >
                  {loaded.includes(slideIndex) ? (
                    <span className="absolute inset-3 sm:inset-5">
                      <ProductMedia
                        src={slide.images[0] ?? null}
                        alt={`${slide.name} perfume`}
                        preload={slideIndex === 0}
                        sizes="(min-width: 1280px) 600px, (min-width: 768px) 48vw, 90vw"
                        fit="contain"
                      />
                    </span>
                  ) : null}
                </Link>
                <div className="min-w-0 md:order-1">
                  <div className="flex items-center gap-4">
                    <span className="font-serif text-5xl leading-none text-brass sm:text-7xl">
                      <span className="sr-only">Rank </span>
                      {String(slideIndex + 1).padStart(2, "0")}
                    </span>
                    <span className="h-px w-10 bg-brass/60" aria-hidden />
                    <span className="text-[11px] uppercase tracking-[0.28em] text-brass">Top {count}</span>
                  </div>
                  <p className="mt-5 text-xs uppercase tracking-[0.26em] text-muted">{slide.category}</p>
                  <h2 className="mt-2 font-serif text-3xl leading-[1.05] text-balance break-words sm:text-4xl lg:text-5xl">
                    {slide.name}
                  </h2>
                  <ProductPrice
                    price={slide.price}
                    compareAtPrice={slide.compareAtPrice}
                    className="mt-4 text-lg text-ink-soft"
                  />
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
                    <Link
                      href={`/product/${slide.slug}`}
                      prefetch={active ? undefined : false}
                      className="inline-flex h-12 items-center justify-center bg-brass px-6 text-xs font-medium uppercase tracking-[0.16em] text-cream transition hover:bg-brass-deep"
                    >
                      Shop now
                    </Link>
                    <PurchaseButtons
                      product={{
                        id: slide.id,
                        slug: slide.slug,
                        name: slide.name,
                        price: slide.price,
                        sizeMl: slide.sizeMl,
                        images: slide.images,
                        stockStatus: slide.stockStatus,
                      }}
                      className="h-12 border border-ink/70 px-6 text-xs uppercase tracking-[0.16em] text-ink transition hover:bg-ink hover:text-cream disabled:opacity-40"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {count > 1 ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-4">
            <div className="flex items-center">
              {slides.map((slide, dot) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show slide ${dot + 1}: ${slide.name}`}
                  aria-current={dot === index ? "true" : undefined}
                  onClick={() => goTo(dot)}
                  className="group inline-flex h-11 w-7 items-center justify-center sm:w-9"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-all duration-300",
                      dot === index ? "w-5 bg-brass" : "w-1.5 bg-muted/60 group-hover:bg-ink",
                    )}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                aria-label={paused || reducedMotion ? "Play slideshow" : "Pause slideshow"}
                disabled={reducedMotion}
                title={reducedMotion ? "Autoplay is off because reduced motion is enabled" : undefined}
                onClick={(event) => {
                  setPaused((value) => !value);
                  if (paused && event.detail > 0) {
                    event.currentTarget.blur();
                    setFocused(false);
                  }
                }}
                className="inline-flex h-11 w-11 items-center justify-center border border-line transition hover:border-brass disabled:opacity-40"
              >
                {paused || reducedMotion ? (
                  <Play className="h-4 w-4" aria-hidden />
                ) : (
                  <Pause className="h-4 w-4" aria-hidden />
                )}
              </button>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => goTo(index - 1)}
                className="inline-flex h-11 w-11 items-center justify-center border border-line transition hover:border-brass"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => goTo(index + 1)}
                className="inline-flex h-11 w-11 items-center justify-center border border-line transition hover:border-brass"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
