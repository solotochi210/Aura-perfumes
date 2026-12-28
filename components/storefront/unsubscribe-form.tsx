"use client";

import { useState, type FormEvent } from "react";
import { unsubscribeNewsletter } from "@/app/(storefront)/newsletter/actions";
import { Input } from "@/components/ui/input";

export function UnsubscribeForm({ token }: { token?: string }) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const result = await unsubscribeNewsletter(token ? { token } : { email: email.trim() });
    setPending(false);
    if (result.ok) setDone(true);
    else setError(result.error);
  }

  if (done) {
    return (
      <p role="status" className="border border-line bg-paper p-6 text-sm leading-6 text-ink-soft rounded-3xl shadow-soft">
        You have been unsubscribed and will no longer receive the Aurane newsletter.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-line bg-paper p-6 rounded-3xl shadow-soft">
      {token ? (
        <p className="text-sm text-ink-soft">Confirm that you want to stop receiving the Aurane newsletter.</p>
      ) : (
        <label className="block text-sm">
          Email address
          <Input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 bg-cream"
          />
        </label>
      )}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="btn-primary h-12 px-6 text-sm disabled:opacity-50"
      >
        {pending ? "Unsubscribing" : "Unsubscribe"}
      </button>
    </form>
  );
}
