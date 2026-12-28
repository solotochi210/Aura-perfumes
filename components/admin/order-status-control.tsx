"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { OrderStatus } from "@/lib/constants";
import { cancelPendingOrder, updateOrderStatus } from "@/app/admin/(panel)/orders/actions";

export function OrderStatusControl({ id, status }: { id: string; status: OrderStatus }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function fulfill() {
    setPending(true);
    try {
      const result = await updateOrderStatus({ id, status: "FULFILLED" });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Order marked fulfilled.");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  async function cancel() {
    setPending(true);
    try {
      const result = await cancelPendingOrder({ id });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Order cancelled.");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === "PAID" ? (
        <button
          type="button"
          onClick={fulfill}
          disabled={pending}
          className="h-11 border border-plum px-4 text-sm disabled:opacity-50 rounded-lg text-plum transition hover:bg-cream-deep"
        >
          {pending ? "Updating…" : "Mark fulfilled"}
        </button>
      ) : null}
      {status === "PENDING" || status === "AWAITING_CONFIRMATION" ? (
        <button
          type="button"
          onClick={cancel}
          disabled={pending}
          className="h-11 border border-danger/50 px-4 text-sm text-danger disabled:opacity-50 rounded-lg transition hover:bg-danger/10"
        >
          {pending ? "Updating…" : "Cancel unpaid order"}
        </button>
      ) : null}
    </div>
  );
}
