import { createHmac, timingSafeEqual } from "crypto";

type PaystackInit = {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    reference: string;
  };
};

type PaystackVerify = {
  status: boolean;
  data?: {
    status: string;
    amount: number;
    reference: string;
    currency: string;
    id: number;
  };
};

function secret() {
  const value = process.env.PAYSTACK_SECRET_KEY;
  if (!value) throw new Error("Paystack is not configured.");
  return value;
}

export function verifyPaystackSignature(rawBody: string, signature: string | null) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const hash = createHmac("sha512", key).update(rawBody).digest("hex");
  const left = Buffer.from(hash, "hex");
  const right = Buffer.from(signature, "hex");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function initializePaystack(input: {
  email: string;
  amount: number;
  reference: string;
  callbackUrl: string;
  orderId: string;
}) {
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) {
    throw new Error("Payment amount must be a positive integer in kobo.");
  }
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: input.amount,
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: { orderId: input.orderId },
    }),
    signal: AbortSignal.timeout(10_000),
  });

  let payload: PaystackInit;
  try {
    payload = (await response.json()) as PaystackInit;
  } catch {
    throw new Error("Paystack returned an invalid initialization response.");
  }
  let authorizationUrl: URL | null = null;
  try {
    authorizationUrl = payload.data?.authorization_url
      ? new URL(payload.data.authorization_url)
      : null;
  } catch {
    authorizationUrl = null;
  }
  if (
    !response.ok ||
    !payload.status ||
    !payload.data?.reference ||
    payload.data.reference !== input.reference ||
    !authorizationUrl ||
    authorizationUrl.protocol !== "https:" ||
    authorizationUrl.hostname !== "checkout.paystack.com"
  ) {
    throw new Error("Paystack could not start this payment.");
  }
  return payload.data;
}

export async function verifyPaystackTransaction(reference: string) {
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${secret()}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok) return null;
  let payload: PaystackVerify;
  try {
    payload = (await response.json()) as PaystackVerify;
  } catch {
    return null;
  }
  if (
    !payload.status ||
    !payload.data ||
    typeof payload.data.status !== "string" ||
    !Number.isSafeInteger(payload.data.amount) ||
    typeof payload.data.reference !== "string" ||
    typeof payload.data.currency !== "string" ||
    !Number.isSafeInteger(payload.data.id)
  ) return null;
  return payload.data;
}
