"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { reportTransferPaidAction } from "@/app/(storefront)/checkout/actions";

export function TransferPaymentReport({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function reportPaid() {
    setPending(true);
    try {
      const result = await reportTransferPaidAction({ orderId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Your pending payment notice was sent. We will confirm after the money arrives.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={reportPaid}
      disabled={pending}
      className="mt-5 h-12 bg-ink px-5 text-sm text-cream disabled:opacity-50"
    >
      {pending ? "Sending notice…" : "I have paid"}
    </button>
  );
}
