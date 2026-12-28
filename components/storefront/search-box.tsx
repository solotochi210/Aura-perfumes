"use client";

import { useEffect, useId, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";
import { ProductMedia } from "@/components/storefront/product-media";

type Suggestion = { slug: string; name: string; category: string; price: number; image: string | null };

export function SearchBox({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<{ term: string; items: Suggestion[] }>({ term: "", items: [] });
  const [active, setActive] = useState(-1);
  const term = query.trim();
  const items = term.length >= 2 && result.term === term ? result.items : [];
  const searched = term.length >= 2 && result.term === term;

  useEffect(() => {
    if (term.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term.slice(0, 80))}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as { suggestions: Suggestion[] };
        setResult({ term, items: data.suggestions });
        setActive(-1);
      } catch {
        // Suggestions are optional; the full search still works.
      }
    }, 220);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [term]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const chosen = items[active];
    onDone();
    if (chosen) router.push(`/product/${chosen.slug}`);
    else router.push(term ? `/shop?q=${encodeURIComponent(term.slice(0, 80))}` : "/shop");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      onDone();
      return;
    }
    if (items.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current <= 0 ? items.length - 1 : current - 1));
    }
  }

  return (
    <div className="relative">
      <form onSubmit={submit} role="search" className="flex items-center gap-2">
        <label className="sr-only" htmlFor="shop-search">
          Search perfumes
        </label>
        <input
          id="shop-search"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={items.length > 0}
          aria-controls={listId}
          aria-activedescendant={active >= 0 && items[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search perfumes or brands"
          autoFocus
          className="h-11 min-w-0 flex-1 rounded-full border border-field bg-paper px-4 text-base text-ink outline-none focus:border-brass sm:text-sm"
        />
        <button
          type="submit"
          className="btn-primary inline-flex h-11 items-center px-4 text-xs uppercase tracking-[0.16em]"
        >
          Search
        </button>
      </form>
      <ul
        id={listId}
        role="listbox"
        aria-label="Search suggestions"
        className={cn(
          "absolute inset-x-0 top-full z-50 mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-line bg-paper shadow-lift",
          items.length === 0 && "hidden",
        )}
      >
        {items.map((item, index) => (
          <li key={item.slug} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
            <Link
              href={`/product/${item.slug}`}
              onClick={onDone}
              tabIndex={-1}
              className={cn("flex items-center gap-3 px-3 py-2 hover:bg-cream-deep", index === active && "bg-cream-deep")}
            >
              <span className="relative h-12 w-10 shrink-0 overflow-hidden bg-cream-deep rounded-xl">
                <ProductMedia src={item.image} alt="" sizes="40px" fit="contain" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-ink">{item.name}</span>
                <span className="block text-[11px] uppercase tracking-[0.14em] text-muted">{item.category}</span>
              </span>
              <span className="text-xs text-brass-deep">{formatNaira(item.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">
        {searched ? `${items.length} suggestions` : ""}
      </p>
    </div>
  );
}
