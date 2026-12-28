"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { toast } from "sonner";
import { saveHeroSlides } from "@/app/admin/(panel)/storefront/actions";
import { ProductMedia } from "@/components/storefront/product-media";
import { formatNaira } from "@/lib/money";
import { HERO_SLIDE_LIMIT } from "@/lib/validations/storefront";

type Option = { id: string; name: string; category: string; image: string | null; price: number };

export function HeroSlidesEditor({ slideIds, products }: { slideIds: string[]; products: Option[] }) {
  const [ids, setIds] = useState(slideIds);
  const [filter, setFilter] = useState("");
  const [choice, setChoice] = useState("");
  const [pending, startTransition] = useTransition();
  const byId = new Map(products.map((product) => [product.id, product]));
  const term = filter.trim().toLowerCase();
  const available = products.filter(
    (product) =>
      !ids.includes(product.id) &&
      (!term || `${product.name} ${product.category}`.toLowerCase().includes(term)),
  );

  function move(index: number, offset: number) {
    const target = index + offset;
    if (target < 0 || target >= ids.length) return;
    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];
    setIds(next);
  }

  function add() {
    if (!choice || ids.length >= HERO_SLIDE_LIMIT) return;
    setIds([...ids, choice]);
    setChoice("");
  }

  function save() {
    startTransition(async () => {
      const result = await saveHeroSlides({ productIds: ids });
      if (result.ok) toast.success("Homepage slider saved");
      else toast.error(result.error);
    });
  }

  return (
    <div className="space-y-4">
      <ol className="space-y-2">
        {ids.map((id, index) => {
          const product = byId.get(id);
          if (!product) return null;
          return (
            <li key={id} className="flex flex-wrap items-center gap-3 border border-line bg-paper p-3 rounded-2xl shadow-soft">
              <span className="w-8 text-center font-serif text-3xl text-brass">{index + 1}</span>
              <span className="relative h-16 w-14 shrink-0 overflow-hidden bg-cream-deep rounded-xl">
                {product.image ? (
                  <ProductMedia src={product.image} alt="" sizes="56px" fit="contain" />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{product.name}</span>
                <span className="block text-xs text-muted">
                  {product.category} · {formatNaira(product.price)}
                </span>
              </span>
              <span className="flex gap-1">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center border border-line disabled:opacity-30 rounded-lg transition hover:bg-cream-deep"
                  aria-label={`Move ${product.name} up`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center border border-line disabled:opacity-30 rounded-lg transition hover:bg-cream-deep"
                  aria-label={`Move ${product.name} down`}
                  disabled={index === ids.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center border border-line text-danger rounded-lg transition hover:bg-danger/10"
                  aria-label={`Remove ${product.name} from the slider`}
                  onClick={() => setIds(ids.filter((entry) => entry !== id))}
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      {ids.length === 0 ? <p className="text-sm text-muted">No perfumes selected for the slider.</p> : null}
      {ids.length < HERO_SLIDE_LIMIT ? (
        <div className="grid gap-2 border border-line p-3 sm:grid-cols-[1fr_1.5fr_auto] rounded-2xl bg-paper shadow-soft">
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Find a perfume"
            aria-label="Find a perfume for the slider"
            className="h-11 border border-field bg-cream px-3 text-sm outline-none focus:border-brass"
          />
          <select
            value={choice}
            onChange={(event) => setChoice(event.target.value)}
            aria-label="Perfume to add to the slider"
            className="h-11 min-w-0 border border-field bg-cream px-3 text-sm outline-none focus:border-brass"
          >
            <option value="">Choose a perfume</option>
            {available.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={add}
            disabled={!choice}
            className="h-11 border border-plum px-4 text-sm disabled:opacity-40 rounded-lg text-plum transition hover:bg-cream-deep"
          >
            Add
          </button>
        </div>
      ) : (
        <p className="text-xs text-muted">Remove a perfume to choose another one.</p>
      )}
      <button
        type="button"
        onClick={save}
        disabled={pending}
        className="btn-primary h-12 px-6 text-sm disabled:opacity-50"
      >
        {pending ? "Saving" : "Save slider"}
      </button>
    </div>
  );
}
