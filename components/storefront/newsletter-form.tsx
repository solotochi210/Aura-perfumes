"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { subscribeNewsletter } from "@/app/(storefront)/newsletter/actions";
import { Input } from "@/components/ui/input";
import { newsletterSchema, type NewsletterInput } from "@/lib/validations/storefront";

export function NewsletterForm() {
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const form = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", consent: false, website: "" },
  });

  async function onSubmit(values: NewsletterInput) {
    setError("");
    const result = await subscribeNewsletter(values);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDone(result.unsubscribeHref);
    form.reset();
  }

  if (done) {
    return (
      <div role="status" className="border border-brass/30 bg-cream p-6">
        <p className="font-serif text-3xl">You are on the list</p>
        <p className="mt-2 text-sm leading-6 text-ink-soft">Thank you for subscribing to the Aurane newsletter.</p>
        <Link href={done} className="mt-3 inline-flex min-h-11 items-center text-xs text-muted underline hover:text-ink">
          Unsubscribe
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="hidden" aria-hidden>
        <label htmlFor="newsletter-website">Website</label>
        <input id="newsletter-website" tabIndex={-1} autoComplete="off" {...form.register("website")} />
      </div>
      <div>
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            placeholder="Your email address"
            aria-invalid={Boolean(form.formState.errors.email)}
            className="bg-cream text-base sm:text-sm"
            {...form.register("email")}
          />
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="h-12 shrink-0 bg-brass px-7 text-xs font-medium uppercase tracking-[0.16em] text-cream transition hover:bg-brass-deep disabled:opacity-50"
          >
            {form.formState.isSubmitting ? "Subscribing" : "Subscribe"}
          </button>
        </div>
        {form.formState.errors.email ? (
          <p className="mt-1 text-xs text-danger">{form.formState.errors.email.message}</p>
        ) : null}
      </div>
      <div>
        <label className="flex items-start gap-3 text-xs leading-5 text-ink-soft">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#d4bc8a]" {...form.register("consent")} />
          <span>
            I agree to receive emails from Aurane about new arrivals and offers. I can unsubscribe at any time. See
            our{" "}
            <Link href="/privacy" className="underline hover:text-brass">
              privacy policy
            </Link>
            .
          </span>
        </label>
        {form.formState.errors.consent ? (
          <p className="mt-1 text-xs text-danger">{form.formState.errors.consent.message}</p>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
      <Link href="/newsletter/unsubscribe" className="inline-flex min-h-8 items-center text-xs text-muted underline hover:text-ink">
        Unsubscribe from the newsletter
      </Link>
    </form>
  );
}
