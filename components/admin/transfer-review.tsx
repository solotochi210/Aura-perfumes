"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { reviewTransferPayment } from "@/app/admin/(panel)/orders/actions";

export function TransferReview({ id }: { id: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function review(decision: "CONFIRM" | "REJECT") {
    setPending(true);
    try {
      const result = await reviewTransferPayment({ id, decision });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success(decision === "CONFIRM" ? "Transfer confirmed." : "Transfer rejected.");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-6 border border-brass/40 bg-paper p-5 rounded-2xl shadow-soft">
      <h2 className="font-serif text-xl">Bank transfer review</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Confirm the credit in the merchant bank account before approving. Customer screenshots are not proof of payment.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => review("CONFIRM")}
          disabled={pending}
          className="btn-primary h-11 px-4 text-sm disabled:opacity-50"
        >
          Confirm transfer
        </button>
        <button
          type="button"
          onClick={() => review("REJECT")}
          disabled={pending}
          className="h-11 border border-danger/50 px-4 text-sm text-danger disabled:opacity-50 rounded-lg transition hover:bg-danger/10"
        >
          Reject transfer
        </button>
      </div>
    </section>
  );
}
