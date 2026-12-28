"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { sendEnquiry } from "@/app/(storefront)/contact/actions";
import { enquirySchema, type EnquiryInput } from "@/lib/validations/enquiry";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function EnquiryForm() {
  const [sent, setSent] = useState(false);
  const form = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", email: "", phone: "", message: "", website: "" },
  });

  async function onSubmit(values: EnquiryInput) {
    const result = await sendEnquiry(values);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setSent(true);
    form.reset();
    toast.success("Your message was sent.");
  }

  if (sent) {
    return (
      <div className="border border-line bg-paper p-6 rounded-3xl shadow-soft">
        <h2 className="font-serif text-3xl">Thank you</h2>
        <p className="mt-3 text-sm leading-7 text-ink-soft">
          We have your message. The shop will reply by email or phone.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 border border-line bg-paper p-6 rounded-3xl shadow-soft" noValidate>
      <h2 className="font-serif text-3xl">Send an enquiry</h2>
      <p className="text-sm leading-6 text-ink-soft">
        Use this form for fragrance, delivery, or order questions. We will reply using the details you provide.
      </p>
      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...form.register("website")} />
      </div>
      <div>
        <Label htmlFor="enquiry-name">Name</Label>
        <Input id="enquiry-name" className="mt-2" autoComplete="name" {...form.register("name")} />
        <FieldError message={form.formState.errors.name?.message} />
      </div>
      <div>
        <Label htmlFor="enquiry-email">Email</Label>
        <Input id="enquiry-email" className="mt-2" type="email" autoComplete="email" {...form.register("email")} />
        <FieldError message={form.formState.errors.email?.message} />
      </div>
      <div>
        <Label htmlFor="enquiry-phone">Phone</Label>
        <Input id="enquiry-phone" className="mt-2" inputMode="tel" autoComplete="tel" {...form.register("phone")} />
        <FieldError message={form.formState.errors.phone?.message} />
      </div>
      <div>
        <Label htmlFor="enquiry-message">Message</Label>
        <Textarea id="enquiry-message" className="mt-2" {...form.register("message")} />
        <FieldError message={form.formState.errors.message?.message} />
      </div>
      <button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="btn-primary h-12 px-6 text-sm disabled:opacity-50"
      >
        {form.formState.isSubmitting ? "Sending" : "Send message"}
      </button>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-danger">{message}</p>;
}
