import { NextResponse } from "next/server";
import { markPaidByReference } from "@/lib/orders";
import { verifyPaystackSignature } from "@/lib/paystack";

type PaystackEvent = {
  event?: string;
  data?: {
    id?: number;
    reference?: string;
    amount?: number;
    status?: string;
    currency?: string;
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 65_536) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }
  const signature = request.headers.get("x-paystack-signature");
  if (!verifyPaystackSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(raw) as PaystackEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.event !== "charge.success" || event.data?.status !== "success") {
    return NextResponse.json({ received: true });
  }

  const reference = event.data.reference;
  const amount = event.data.amount;
  const currency = event.data.currency;
  const transactionId = event.data.id;
  if (
    !reference ||
    typeof amount !== "number" ||
    !currency ||
    typeof transactionId !== "number" ||
    !Number.isSafeInteger(transactionId) ||
    transactionId <= 0
  ) {
    return NextResponse.json({ error: "Incomplete payload" }, { status: 400 });
  }

  const result = await markPaidByReference(reference, amount, currency, String(transactionId));
  if (!result.ok && (result.reason === "amount" || result.reason === "currency")) {
    return NextResponse.json({ received: true, reviewRequired: true });
  }
  if (!result.ok && result.reason !== "missing") {
    return NextResponse.json({ error: "Payment could not be matched to an order" }, { status: 400 });
  }
  return NextResponse.json({ received: true });
}
