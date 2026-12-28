"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveScentOfDay } from "@/app/admin/(panel)/storefront/actions";

type Option = { id: string; name: string; category: string; inStock: boolean };

export function ScentOfDayEditor({ initialId, products }: { initialId: string | null; products: Option[] }) {
  const [choice, setChoice] = useState(initialId ?? "");
  const [filter, setFilter] = useState("");
  const [pending, startTransition] = useTransition();
  const term = filter.trim().toLowerCase();
  const options = products.filter(
    (product) =>
      product.id === choice ||
      (product.inStock && (!term || `${product.name} ${product.category}`.toLowerCase().includes(term))),
  );

  function save() {
    startTransition(async () => {
      const result = await saveScentOfDay({ productId: choice || null });
      if (result.ok) toast.success(choice ? "Scent of the Day saved" : "Automatic daily rotation is on");
      else toast.error(result.error);
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 rounded-2xl border border-line bg-paper p-3 sm:grid-cols-[1fr_1.5fr]">
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Find a perfume"
          aria-label="Find a perfume for Scent of the Day"
          className="h-11 border border-field bg-cream px-3 text-sm outline-none focus:border-brass"
        />
        <select
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          aria-label="Scent of the Day perfume"
          className="h-11 min-w-0 border border-field bg-cream px-3 text-sm outline-none focus:border-brass"
        >
          <option value="">Automatic daily rotation</option>
          {options.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
              {product.inStock ? "" : " (out of stock)"}
            </option>
          ))}
        </select>
      </div>
      <button type="button" onClick={save} disabled={pending} className="btn-primary h-12 px-6 text-sm disabled:opacity-50">
        {pending ? "Saving" : "Save Scent of the Day"}
      </button>
    </div>
  );
}
