"use client";

import { useState } from "react";
import { toast } from "sonner";
import { saveDeliveryRates } from "@/app/admin/(panel)/settings/actions";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { koboToNaira } from "@/lib/money";
import { Input } from "@/components/ui/input";

export function DeliveryRatesForm({
  rates,
  fallbackFee,
}: {
  rates: { state: string; fee: number | null }[];
  fallbackFee: number;
}) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      NIGERIAN_STATES.map((state) => {
        const current = rates.find((row) => row.state === state)?.fee;
        return [state, current == null ? "" : String(koboToNaira(current))];
      }),
    ),
  );
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const result = await saveDeliveryRates({
        rates: NIGERIAN_STATES.map((state) => ({
          state,
          fee: Math.round((Number(values[state]) || 0) * 100),
        })),
      });
      if (!result.ok) toast.error(result.error);
      else toast.success("Delivery fees saved");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel space-y-4 p-6">
      <p className="max-w-xl text-sm leading-6 text-muted">
        Set a fee for each state. If a state has no saved fee, checkout uses the default delivery fee of{" "}
        {koboToNaira(fallbackFee).toLocaleString("en-NG")} naira.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {NIGERIAN_STATES.map((state) => (
          <label key={state} className="block">
            <span className="text-xs uppercase tracking-[0.16em] text-muted">{state}</span>
            <Input
              className="mt-2"
              type="number"
              min="0"
              step="0.01"
              value={values[state] ?? ""}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [state]: event.target.value,
                }))
              }
            />
          </label>
        ))}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="btn-primary h-12 px-6 text-sm disabled:opacity-50"
      >
        {pending ? "Saving" : "Save delivery fees"}
      </button>
    </form>
  );
}
