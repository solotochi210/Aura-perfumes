"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { formatNaira } from "@/lib/money";
import { useCart } from "@/store/cart";
import type { PublicSettings } from "@/lib/settings";
import { placeTransferOrder, quoteCheckout } from "@/app/(storefront)/checkout/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormValues = Pick<
  CheckoutInput,
  "customerName" | "customerPhone" | "customerEmail" | "deliveryAddress" | "paymentMethod" | "giftCardCode"
>;
type Quote = {
  items: { productId: string; name: string; sizeMl: number; quantity: number; unitPrice: number }[];
  subtotal: number;
  deliveryFee: number;
  giftCardDiscount: number;
  totalAmount: number;
};

export function CheckoutForm({
  settings,
  paystackEnabled,
}: {
  settings: PublicSettings;
  paystackEnabled: boolean;
}) {
  const items = useCart((state) => state.items);
  const clear = useCart((state) => state.clear);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [quote, setQuote] = useState<{ key: string; data: Quote } | null>(null);
  const [quotePending, setQuotePending] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const checkoutKey = useSyncExternalStore(subscribeCheckoutKey, getCheckoutKeySnapshot, () => "");
  const form = useForm<FormValues>({
    resolver: zodResolver(
      checkoutSchema.pick({
        customerName: true,
        customerPhone: true,
        customerEmail: true,
        deliveryAddress: true,
        paymentMethod: true,
        giftCardCode: true,
      }),
    ),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      deliveryAddress: "",
      paymentMethod: paystackEnabled ? "PAYSTACK" : "TRANSFER",
      giftCardCode: "",
    },
  });
  const giftCardCode = useWatch({ control: form.control, name: "giftCardCode" });
  const method = useWatch({ control: form.control, name: "paymentMethod" });

  const bankTransferEnabled =
    Boolean(settings.bankName.trim()) &&
    Boolean(settings.accountName.trim()) &&
    Boolean(settings.accountNumber.trim());
  const quoteInput = useMemo(
    () => ({
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      giftCardCode: giftCardCode?.trim() || undefined,
    }),
    [giftCardCode, items],
  );
  const quoteRequestKey = JSON.stringify(quoteInput);
  const activeQuote = quote?.key === quoteRequestKey ? quote.data : null;

  useEffect(() => {
    const saved = window.sessionStorage.getItem("aurane-checkout-key");
    if (!saved || !/^[0-9a-f-]{36}$/i.test(saved)) {
      window.sessionStorage.setItem("aurane-checkout-key", crypto.randomUUID());
      window.dispatchEvent(new Event("aurane-checkout-key-change"));
    }
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      return;
    }
    let active = true;
    const timeout = window.setTimeout(() => {
      setQuotePending(true);
      setQuoteError("");
      void quoteCheckout(quoteInput)
        .then((result) => {
          if (!active) return;
          if (!result.ok) {
            setQuote(null);
            setQuoteError(result.error);
          } else {
            setQuote({ key: quoteRequestKey, data: result.quote });
          }
        })
        .catch(() => {
          if (!active) return;
          setQuote(null);
          setQuoteError("We could not calculate the secure total. Please try again.");
        })
        .finally(() => {
          if (active) setQuotePending(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [items.length, quoteInput, quoteRequestKey]);

  const methodAvailable =
    (method === "PAYSTACK" && paystackEnabled) || (method === "TRANSFER" && bankTransferEnabled);

  if (items.length === 0) {
    return (
      <div className="py-20">
        <h1 className="font-serif text-5xl">Nothing to checkout</h1>
        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="mt-8 h-12 bg-ink px-6 text-sm text-cream"
        >
          Return to the shop
        </button>
      </div>
    );
  }

  async function refreshQuote() {
    const result = await quoteCheckout(quoteInput);
    if (result.ok) {
      setQuote({ key: quoteRequestKey, data: result.quote });
      setQuoteError("");
    } else {
      setQuote(null);
      setQuoteError(result.error);
    }
  }

  async function onSubmit(values: FormValues) {
    if (!activeQuote || !checkoutKey || !methodAvailable) return;
    const payload: CheckoutInput = {
      ...values,
      giftCardCode: values.giftCardCode?.trim() || undefined,
      checkoutKey,
      quotedTotal: activeQuote.totalAmount,
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    };
    setPending(true);
    try {
      if (values.paymentMethod === "PAYSTACK") {
        const response = await fetch("/api/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(15_000),
        });
        const data = (await response.json()) as { authorizationUrl?: string; orderId?: string; error?: string };
        if (!response.ok) {
          toast.error(data.error ?? "Payment could not be started.");
          await refreshQuote();
          return;
        }
        if (data.authorizationUrl) {
          window.location.assign(data.authorizationUrl);
          return;
        }
        if (data.orderId) {
          router.push(`/order/${data.orderId}`);
          return;
        }
        toast.error("Payment could not be started.");
        return;
      }

      const result = await placeTransferOrder(payload);
      if (!result.ok) {
        toast.error(result.error);
        await refreshQuote();
        return;
      }
      clear();
      window.sessionStorage.removeItem("aurane-checkout-key");
      router.push(`/order/${result.orderId}`);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      toast.error(timedOut ? "Checkout timed out. Please try again." : "Checkout could not be completed. Please try again.");
      await refreshQuote();
    } finally {
      setPending(false);
    }
  }

  const submitLabel = method === "PAYSTACK" ? "Pay with Paystack" : "Place transfer order";

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-8">
        <section>
          <h1 className="font-serif text-5xl">Checkout</h1>
          <p className="mt-3 text-sm text-ink-soft">Guest checkout. No account needed.</p>
        </section>
        <section className="grid gap-4">
          <div>
            <Label htmlFor="customerName">Name</Label>
            <Input id="customerName" className="mt-2" {...form.register("customerName")} />
            <FieldError message={form.formState.errors.customerName?.message} />
          </div>
          <div>
            <Label htmlFor="customerPhone">Phone</Label>
            <Input id="customerPhone" className="mt-2" inputMode="tel" {...form.register("customerPhone")} />
            <FieldError message={form.formState.errors.customerPhone?.message} />
          </div>
          <div>
            <Label htmlFor="customerEmail">Email</Label>
            <Input id="customerEmail" className="mt-2" type="email" {...form.register("customerEmail")} />
            <FieldError message={form.formState.errors.customerEmail?.message} />
          </div>
          <div>
            <Label htmlFor="deliveryAddress">Delivery address</Label>
            <Textarea id="deliveryAddress" className="mt-2 min-h-28" {...form.register("deliveryAddress")} />
            <FieldError message={form.formState.errors.deliveryAddress?.message} />
          </div>
          <div>
            <Label htmlFor="giftCardCode">Gift card</Label>
            <Input id="giftCardCode" className="mt-2" {...form.register("giftCardCode")} placeholder="Optional" />
          </div>
        </section>
        <fieldset className="space-y-3">
          <legend className="text-xs uppercase tracking-[0.18em] text-muted">Payment</legend>
          <label className={`flex gap-3 border border-line bg-paper p-4 ${paystackEnabled ? "cursor-pointer" : "opacity-60"}`}>
            <input
              type="radio"
              value="PAYSTACK"
              className="mt-1"
              disabled={!paystackEnabled}
              {...form.register("paymentMethod")}
            />
            <span>
              <span className="block text-sm">Card or bank via Paystack</span>
              <span className="mt-1 block text-sm text-muted">
                {paystackEnabled ? "Pay securely with Paystack." : "Online card payment is temporarily unavailable."}
              </span>
            </span>
          </label>
          <label className={`flex gap-3 border border-line bg-paper p-4 ${bankTransferEnabled ? "cursor-pointer" : "opacity-60"}`}>
            <input
              type="radio"
              value="TRANSFER"
              className="mt-1"
              disabled={!bankTransferEnabled}
              {...form.register("paymentMethod")}
            />
            <span>
              <span className="block text-sm">Bank transfer</span>
              <span className="mt-1 block text-sm text-muted">
                Create the order to receive its payment reference and confirmation button.
              </span>
            </span>
          </label>
        </fieldset>
        {method === "TRANSFER" ? (
          <section className="border border-brass/40 bg-paper p-5 text-sm leading-7">
            <p className="text-xs uppercase tracking-[0.18em] text-brass-deep">Transfer to</p>
            <p className="mt-3">{settings.bankName}</p>
            <p>{settings.accountName}</p>
            <p className="font-medium">{settings.accountNumber}</p>
            <p className="mt-2 text-muted">Your exact total and order reference will appear after you place the order.</p>
          </section>
        ) : null}
      </div>
      <aside className="h-fit border border-line bg-paper p-6">
        <h2 className="font-serif text-3xl">Order</h2>
        {items.length > 0 && activeQuote ? (
          <>
            <ul className="mt-6 space-y-4 text-sm">
              {activeQuote.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-4">
                  <span>
                    {item.name}
                    {item.sizeMl > 0 ? (
                      <span className="block text-xs text-muted">
                        {item.sizeMl}ml × {item.quantity}
                      </span>
                    ) : (
                      <span className="block text-xs text-muted">Quantity × {item.quantity}</span>
                    )}
                  </span>
                  <span>{formatNaira(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
              <SummaryRow label="Subtotal" amount={activeQuote.subtotal} />
              <SummaryRow label="Delivery" amount={activeQuote.deliveryFee} />
              {activeQuote.giftCardDiscount > 0 ? (
                <SummaryRow label="Gift card" amount={-activeQuote.giftCardDiscount} />
              ) : null}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.16em] text-muted">Total</span>
              <span className="font-serif text-3xl">{formatNaira(activeQuote.totalAmount)}</span>
            </div>
          </>
        ) : (
          <p className="mt-6 text-sm text-muted">
            {quotePending ? "Calculating your secure total…" : quoteError || "Order total is unavailable."}
          </p>
        )}
        {quoteError ? <p role="alert" className="mt-3 text-sm text-danger">{quoteError}</p> : null}
        {!paystackEnabled && !bankTransferEnabled ? (
          <p role="alert" className="mt-4 text-sm text-danger">Payments are not configured. Please contact us.</p>
        ) : null}
        <button
          type="submit"
          disabled={pending || quotePending || !activeQuote || !checkoutKey || !methodAvailable}
          className="mt-6 h-14 w-full bg-ink text-sm text-cream disabled:opacity-50"
        >
          {pending ? "Please wait" : quotePending ? "Calculating total" : submitLabel}
        </button>
      </aside>
    </form>
  );
}

function subscribeCheckoutKey(callback: () => void) {
  window.addEventListener("aurane-checkout-key-change", callback);
  return () => window.removeEventListener("aurane-checkout-key-change", callback);
}

function getCheckoutKeySnapshot() {
  return typeof window === "undefined"
    ? ""
    : window.sessionStorage.getItem("aurane-checkout-key") ?? "";
}

function SummaryRow({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex justify-between gap-4 text-muted">
      <span>{label}</span>
      <span>{amount < 0 ? `−${formatNaira(Math.abs(amount))}` : formatNaira(amount)}</span>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-danger">{message}</p>;
}
