"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { formatNaira } from "@/lib/money";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { useCart, useCartHydrated } from "@/store/cart";
import type { PublicSettings } from "@/lib/settings";
import { placeTransferOrder, quoteCheckout } from "@/app/(storefront)/checkout/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormValues = Pick<
  CheckoutInput,
  | "customerName"
  | "customerPhone"
  | "customerEmail"
  | "deliveryAddress"
  | "deliveryState"
  | "paymentMethod"
  | "giftCardCode"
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
  const hydrated = useCartHydrated();
  const clear = useCart((state) => state.clear);
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pending, setPending] = useState(false);
  const [quote, setQuote] = useState<{ key: string; data: Quote } | null>(null);
  const [quotePending, setQuotePending] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const checkoutKey = useSyncExternalStore(subscribeCheckoutKey, getCheckoutKeySnapshot, () => "");
  const bankTransferEnabled =
    Boolean(settings.bankName.trim()) &&
    Boolean(settings.accountName.trim()) &&
    Boolean(settings.accountNumber.trim());
  const form = useForm<FormValues>({
    resolver: zodResolver(
      checkoutSchema.pick({
        customerName: true,
        customerPhone: true,
        customerEmail: true,
        deliveryAddress: true,
        deliveryState: true,
        paymentMethod: true,
        giftCardCode: true,
      }),
    ),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      deliveryAddress: "",
      deliveryState: "Lagos",
      paymentMethod: paystackEnabled ? "PAYSTACK" : "TRANSFER",
      giftCardCode: "",
    },
  });
  const giftCardCode = useWatch({ control: form.control, name: "giftCardCode" });
  const deliveryState = useWatch({ control: form.control, name: "deliveryState" });
  const method = useWatch({ control: form.control, name: "paymentMethod" });

  const quoteInput = useMemo(
    () => ({
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      giftCardCode: giftCardCode?.trim() || undefined,
      deliveryState,
    }),
    [deliveryState, giftCardCode, items],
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
    if (!paystackEnabled && bankTransferEnabled) {
      form.setValue("paymentMethod", "TRANSFER");
    }
  }, [bankTransferEnabled, form, paystackEnabled]);

  useEffect(() => {
    if (!hydrated || items.length === 0 || !deliveryState) {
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
  }, [deliveryState, hydrated, items.length, quoteInput, quoteRequestKey]);

  const methodAvailable =
    (method === "PAYSTACK" && paystackEnabled) || (method === "TRANSFER" && bankTransferEnabled);

  if (!hydrated) {
    return (
      <div className="py-20">
        <h1 className="font-serif text-5xl">Checkout</h1>
        <p className="mt-3 text-sm text-muted">Loading your cart.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20">
        <h1 className="font-serif text-5xl">Your cart is empty</h1>
        <p className="mt-3 text-sm text-muted">Add a perfume before checkout.</p>
        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="btn-primary mt-8 h-12 px-6 text-sm"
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

  async function goToPayment() {
    const valid = await form.trigger([
      "customerName",
      "customerPhone",
      "customerEmail",
      "deliveryAddress",
      "deliveryState",
    ]);
    if (valid) setStep(3);
  }

  async function onSubmit(values: FormValues) {
    if (step !== 3) return;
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

  const submitLabel = method === "PAYSTACK" ? "Pay with Paystack" : "Save pending payment";

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-8">
        <section>
          <h1 className="font-serif text-5xl">Checkout</h1>
          <p className="mt-3 text-sm text-ink-soft">Cart, then delivery details, then payment. Guest checkout.</p>
          <ol className="mt-6 flex flex-wrap gap-2 text-xs uppercase tracking-[0.14em] text-muted">
            <li className={step === 1 ? "rounded-full bg-plum px-3 py-2 font-medium text-ivory" : "rounded-full bg-paper px-3 py-2"}>1. Cart</li>
            <li className={step === 2 ? "rounded-full bg-plum px-3 py-2 font-medium text-ivory" : "rounded-full bg-paper px-3 py-2"}>2. Delivery</li>
            <li className={step === 3 ? "rounded-full bg-plum px-3 py-2 font-medium text-ivory" : "rounded-full bg-paper px-3 py-2"}>3. Payment</li>
          </ol>
        </section>

        {step === 1 ? (
          <section className="space-y-4">
            <ul className="space-y-4 border border-line bg-paper p-5 text-sm rounded-3xl shadow-soft">
              {items.map((item) => (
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
                  <span>{formatNaira(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Link href="/cart" className="inline-flex h-12 items-center border border-plum px-6 text-sm rounded-full text-plum transition hover:bg-cream-deep">
                Edit cart
              </Link>
              <button type="button" onClick={() => setStep(2)} className="btn-primary h-12 px-6 text-sm">
                Continue to delivery
              </button>
            </div>
          </section>
        ) : null}

        {step === 2 ? (
          <section className="panel grid gap-4 p-5 sm:p-6">
            <div>
              <Label htmlFor="customerName">Name</Label>
              <Input id="customerName" className="mt-2" autoComplete="name" {...form.register("customerName")} />
              <FieldError message={form.formState.errors.customerName?.message} />
            </div>
            <div>
              <Label htmlFor="customerPhone">Phone</Label>
              <Input id="customerPhone" className="mt-2" inputMode="tel" autoComplete="tel" {...form.register("customerPhone")} />
              <FieldError message={form.formState.errors.customerPhone?.message} />
            </div>
            <div>
              <Label htmlFor="customerEmail">Email</Label>
              <Input id="customerEmail" className="mt-2" type="email" autoComplete="email" {...form.register("customerEmail")} />
              <FieldError message={form.formState.errors.customerEmail?.message} />
            </div>
            <div>
              <Label htmlFor="deliveryState">State</Label>
              <select
                id="deliveryState"
                className="mt-2 h-12 w-full border border-field bg-paper px-3 text-sm text-ink outline-none focus:border-brass"
                {...form.register("deliveryState")}
              >
                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <FieldError message={form.formState.errors.deliveryState?.message} />
            </div>
            <div>
              <Label htmlFor="deliveryAddress">Delivery address</Label>
              <Textarea id="deliveryAddress" className="mt-2 min-h-28" autoComplete="street-address" {...form.register("deliveryAddress")} />
              <FieldError message={form.formState.errors.deliveryAddress?.message} />
            </div>
            <div>
              <Label htmlFor="giftCardCode">Gift card</Label>
              <Input id="giftCardCode" className="mt-2" {...form.register("giftCardCode")} placeholder="Optional" />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setStep(1)} className="h-12 border border-plum px-6 text-sm rounded-full text-plum transition hover:bg-cream-deep">
                Back to cart
              </button>
              <button type="button" onClick={() => void goToPayment()} className="btn-primary h-12 px-6 text-sm">
                Continue to payment
              </button>
            </div>
          </section>
        ) : null}

        {step === 3 ? (
          <>
            <fieldset className="space-y-3">
              <legend className="text-xs uppercase tracking-[0.18em] text-muted">Payment</legend>
              {paystackEnabled ? (
                <label className="flex cursor-pointer gap-3 rounded-2xl border border-line bg-paper p-4 shadow-soft transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-blush/50">
                  <input type="radio" value="PAYSTACK" className="mt-1" {...form.register("paymentMethod")} />
                  <span>
                    <span className="block text-sm">Paystack</span>
                    <span className="mt-1 block text-sm text-muted">Pay securely with card or bank through Paystack.</span>
                  </span>
                </label>
              ) : (
                <p className="border border-line bg-paper p-4 text-sm text-muted rounded-3xl shadow-soft">
                  Online card payment is temporarily unavailable.
                </p>
              )}
              {bankTransferEnabled ? (
                <label className="flex cursor-pointer gap-3 rounded-2xl border border-line bg-paper p-4 shadow-soft transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-blush/50">
                  <input type="radio" value="TRANSFER" className="mt-1" {...form.register("paymentMethod")} />
                  <span>
                    <span className="block text-sm">Bank transfer</span>
                    <span className="mt-1 block text-sm text-muted">
                      Transfer the exact amount. “I have paid” saves a pending payment until we confirm the money arrived.
                    </span>
                  </span>
                </label>
              ) : null}
            </fieldset>
            {method === "TRANSFER" && bankTransferEnabled ? (
              <section className="border border-brass/40 bg-paper p-5 text-sm leading-7 rounded-3xl shadow-soft">
                <p className="text-xs uppercase tracking-[0.18em] text-brass-deep">Transfer to</p>
                <p className="mt-3">{settings.bankName}</p>
                <p>{settings.accountName}</p>
                <p className="font-medium">{settings.accountNumber}</p>
                {activeQuote ? (
                  <p className="mt-2">
                    Exact amount: <strong>{formatNaira(activeQuote.totalAmount)}</strong>
                  </p>
                ) : null}
                <p className="mt-2 text-muted">
                  The payment reference appears after you save this pending payment. Use that reference as the transfer narration.
                </p>
              </section>
            ) : null}
            <button type="button" onClick={() => setStep(2)} className="h-12 border border-plum px-6 text-sm rounded-full text-plum transition hover:bg-cream-deep">
              Back to delivery
            </button>
          </>
        ) : null}
      </div>
      <aside className="panel h-fit border-t-4 border-t-gold p-6 lg:sticky lg:top-48">
        <h2 className="font-serif text-3xl">Total</h2>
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
              <span className="font-serif text-3xl font-semibold text-plum">{formatNaira(activeQuote.totalAmount)}</span>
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
        {step === 3 ? (
          <button
            type="submit"
            disabled={pending || quotePending || !activeQuote || !checkoutKey || !methodAvailable}
            className="btn-primary mt-6 h-14 w-full text-sm disabled:opacity-50"
          >
            {pending ? "Please wait" : quotePending ? "Calculating total" : submitLabel}
          </button>
        ) : (
          <p className="mt-6 text-sm text-muted">The server calculates the total, including delivery for your state.</p>
        )}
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
