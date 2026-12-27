import { NextResponse } from "next/server";
import { CheckoutPriceChangedError, createPaystackAttempt, createPendingOrder, failPaystackAttempt, savePaystackAuthorization } from "@/lib/orders";
import { initializePaystack } from "@/lib/paystack";
import { consumePublicRateLimit, getRequestIp } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validations/checkout";
import { getSiteUrl } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    if (!process.env.PAYSTACK_SECRET_KEY) {
      return NextResponse.json({ error: "Card payments are temporarily unavailable." }, { status: 503 });
    }
    if (!(await consumePublicRateLimit("paystack-initialize", await getRequestIp(), 8))) {
      return NextResponse.json({ error: "Too many payment attempts. Please wait and try again." }, { status: 429 });
    }

    const raw = await request.text();
    if (raw.length > 16_384) {
      return NextResponse.json({ error: "Checkout details are too large." }, { status: 413 });
    }
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Check the checkout details and try again." }, { status: 400 });
    }
    const parsed = checkoutSchema.safeParse(json);
    if (!parsed.success || parsed.data.paymentMethod !== "PAYSTACK") {
      return NextResponse.json({ error: "Check the checkout details and try again." }, { status: 400 });
    }

    const { record, placed } = await createPendingOrder(parsed.data);
    const { attempt, reused } = await createPaystackAttempt(record.id, parsed.data.checkoutKey);

    if (attempt.status === "SUCCESS" || record.status === "PAID" || record.status === "FULFILLED") {
      return NextResponse.json({ orderId: record.id });
    }
    if (attempt.status === "FAILED" || attempt.status === "REFUND_REQUIRED") {
      return NextResponse.json(
        { error: "This payment attempt has ended. Start a new checkout to try again." },
        { status: 409 },
      );
    }
    if (reused) {
      if (attempt.authorizationUrl && attempt.status === "PENDING") {
        return NextResponse.json({ authorizationUrl: attempt.authorizationUrl, orderId: record.id });
      }
      return NextResponse.json(
        { error: "A payment attempt is already being prepared. Please try again shortly." },
        { status: 409 },
      );
    }

    try {
      const payment = await initializePaystack({
        email: placed.customerEmail,
        amount: attempt.amount,
        reference: attempt.reference,
        callbackUrl: `${getSiteUrl()}/order/${placed.id}`,
        orderId: placed.id,
      });
      const saved = await savePaystackAuthorization(attempt.id, payment.authorization_url);
      if (saved.status === "SUCCESS") return NextResponse.json({ orderId: record.id });
      return NextResponse.json({ authorizationUrl: payment.authorization_url, orderId: record.id });
    } catch (error) {
      console.error("Paystack initialization failed", error);
      await failPaystackAttempt(attempt.id);
      return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 502 });
    }
  } catch (error) {
    if (error instanceof CheckoutPriceChangedError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Checkout order creation failed", error);
    return NextResponse.json({ error: "We could not create your order. Please try again." }, { status: 400 });
  }
}
