"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { confirmEnquiry, deleteEnquiry } from "@/app/admin/(panel)/enquiries/actions";

export function EnquiryActions({
  id,
  confirmed,
}: {
  id: string;
  confirmed: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    try {
      const result = await confirmEnquiry({ id });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Message confirmed.");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this message?")) return;
    setPending(true);
    try {
      const result = await deleteEnquiry({ id });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Message deleted.");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {confirmed ? null : (
        <button
          type="button"
          onClick={() => void confirm()}
          disabled={pending}
          className="btn-primary h-10 px-3 text-xs uppercase tracking-[0.14em] disabled:opacity-50"
        >
          Confirm
        </button>
      )}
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
