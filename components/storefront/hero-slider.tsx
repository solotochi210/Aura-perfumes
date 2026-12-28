"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { PublicProduct } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { ProductMedia } from "@/components/storefront/product-media";

const AUTOPLAY_MS = 5000;
const motionQuery = "(prefers-reduced-motion: reduce)";
const controlClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-plum shadow-soft transition hover:bg-primary hover:text-white disabled:opacity-40";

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

const tabletQuery = "(min-width: 768px)";
const desktopQuery = "(min-width: 1024px)";

function subscribeViewport(onChange: () => void) {
  const queries = [window.matchMedia(tabletQuery), window.matchMedia(desktopQuery)];
  queries.forEach((media) => media.addEventListener("change", onChange));
  return () => queries.forEach((media) => media.removeEventListener("change", onChange));
}

function useVisibleCount() {
  return useSyncExternalStore(
    subscribeViewport,
    () => (window.matchMedia(desktopQuery).matches ? 3 : window.matchMedia(tabletQuery).matches ? 2 : 1),
    () => 1,
  );
}

export type HeroSlideProduct = Pick<PublicProduct, "id" | "name" | "slug" | "images">;

export function HeroSlider({ slides }: { slides: HeroSlideProduct[] }) {
  const [index, setIndex] = useState(0);
  const [backward, setBackward] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loaded, setLoaded] = useState<number[]>([0]);
  const reducedMotion = useReducedMotion();
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const count = slides.length;
  const visible = Math.min(useVisibleCount(), count);
  const playing = count > visible && !paused && !hovered && !focused && !reducedMotion;

  function remember(target: number) {
    setLoaded((current) => {
      const added = Array.from({ length: visible }, (_, offset) => (target + offset) % count).filter(
        (entry) => !current.includes(entry),
      );
      return added.length > 0 ? [...current, ...added] : current;
    });
  }

  function goTo(next: number) {
    const target = (next + count) % count;
    remember(index);
    setBackward(next < index);
    setIndex(target);
    remember(target);
  }

  useEffect(() => {
    if (!playing) return;
    const next = (index + 1) % count;
    const load = (entries: number[]) =>
      setLoaded((current) => {
        const added = entries.filter((entry) => !current.includes(entry));
        return added.length > 0 ? [...current, ...added] : current;
      });
    const warm = window.setTimeout(() => load([(index + visible) % count]), AUTOPLAY_MS - 2000);
    const timer = window.setTimeout(() => {
      load(Array.from({ length: visible + 1 }, (_, offset) => (index + offset) % count));
      setBackward(false);
      setIndex(next);
    }, AUTOPLAY_MS);
    return () => {
      window.clearTimeout(warm);
      window.clearTimeout(timer);
    };
  }, [playing, index, count, visible]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    swiped.current = false;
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
      swiped.current = true;
      goTo(index + (dx < 0 ? 1 : -1));
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Top perfumes"
      className="blush-wash relative w-full overflow-hidden px-3 pt-4 pb-4 sm:px-6 sm:pt-6 lg:px-8"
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
      <div className="relative mx-auto max-w-[90rem]">
        <div
          className={cn(
            "relative aspect-[4/5] max-h-[75svh] w-full touch-pan-y overflow-hidden",
            count >= 2 && "md:aspect-[8/5]",
            count >= 3 && "lg:aspect-[12/5]",
          )}
          aria-live={playing ? "off" : "polite"}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
        >
          {slides.map((slide, slideIndex) => {
            const offset = (slideIndex - index + count) % count;
            const active = offset < visible;
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} of ${count}`}
                aria-hidden={!active}
                inert={!active}
                className={cn(
                  "absolute inset-y-0 left-0 w-full transition-[transform,opacity,visibility] duration-700 ease-in-out",
                  count >= 2 && "md:w-1/2",
                  count >= 3 && "lg:w-1/3",
                  offset === 0 && "visible z-10 translate-x-0 opacity-100",
                  offset === 1 && "invisible translate-x-full opacity-0 md:visible md:z-10 md:opacity-100",
                  offset === 2 &&
                    "invisible translate-x-[200%] opacity-0 lg:visible lg:z-10 lg:opacity-100",
                  offset > 2 &&
                    (offset === count - 1
                      ? cn("invisible -translate-x-full opacity-0", backward && "transition-none")
                      : cn("invisible translate-x-[300%] opacity-0", !backward && "transition-none")),
                )}
              >
                <Link
                  href={`/product/${slide.slug}`}
                  prefetch={active ? undefined : false}
                  aria-label={slide.name}
                  draggable={false}
                  onClick={(event) => {
                    if (swiped.current) {
                      event.preventDefault();
                      swiped.current = false;
                    }
                  }}
                  className="group absolute inset-0 block overflow-hidden rounded-[2rem] bg-blush shadow-soft focus-visible:-outline-offset-4 md:inset-x-2"
                >
                  {active || offset < 3 || loaded.includes(slideIndex) ? (
                    <ProductMedia
                      src={slide.images[0] ?? null}
                      alt={`${slide.name} perfume`}
                      preload={slideIndex === 0}
                      eager={active}
                      sizes="(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw"
                      fit="cover"
                      zoom
                    />
                  ) : null}
                </Link>
              </div>
            );
          })}
        </div>

        {count > visible ? (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => goTo(index - 1)}
              className={cn(controlClass, "absolute top-1/2 left-3 z-20 -translate-y-1/2 sm:left-6")}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => goTo(index + 1)}
              className={cn(controlClass, "absolute top-1/2 right-3 z-20 -translate-y-1/2 sm:right-6")}
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
            <div className="mx-auto mt-4 flex w-fit items-center rounded-full bg-paper pl-2 shadow-soft">
              {slides.map((slide, dot) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show slide ${dot + 1}: ${slide.name}`}
                  aria-current={dot === index ? "true" : undefined}
                  onClick={() => goTo(dot)}
                  className="group inline-flex h-11 w-7 items-center justify-center sm:w-8"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-all duration-300",
                      dot === index ? "w-5 bg-brass" : "w-1.5 bg-ink/60 group-hover:bg-ink",
                    )}
                  />
                </button>
              ))}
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
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:text-brass disabled:opacity-40"
              >
                {paused || reducedMotion ? (
                  <Play className="h-4 w-4" aria-hidden />
                ) : (
                  <Pause className="h-4 w-4" aria-hidden />
                )}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
