"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { confirmAdminOrder, deleteAdminOrder } from "@/app/admin/(panel)/orders/actions";
import { canConfirmOrder, type OrderStatus, type PaymentMethod } from "@/lib/constants";

export function OrderActions({
  id,
  status,
  paymentMethod,
  redirectOnDelete = false,
}: {
  id: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  redirectOnDelete?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const showConfirm = canConfirmOrder(status, paymentMethod);

  async function confirm() {
    setPending(true);
    try {
      const result = await confirmAdminOrder({ id });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Order confirmed.");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this order?")) return;
    setPending(true);
    try {
      const result = await deleteAdminOrder({ id });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Order deleted.");
        if (redirectOnDelete) router.push("/admin/orders");
        else router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-w-[11rem] flex-wrap gap-2">
      {showConfirm ? (
        <button
          type="button"
          onClick={() => void confirm()}
          disabled={pending}
          className="btn-primary h-10 px-3 text-xs uppercase tracking-[0.14em] disabled:opacity-50"
        >
          Confirm
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => void remove()}
        disabled={pending}
        className="h-10 border border-danger/50 px-3 text-xs uppercase tracking-[0.14em] text-danger disabled:opacity-50 rounded-lg transition hover:bg-danger/10"
      >
        Delete
      </button>
    </div>
  );
}
