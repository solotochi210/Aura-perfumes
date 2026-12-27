import type { PaymentAttemptStatus, OrderStatus } from "@prisma/client";

type AttemptSnapshot = {
  id: string;
  orderId: string;
  idempotencyKey: string;
  reference: string;
  amount: number;
  status: PaymentAttemptStatus;
  authorizationUrl: string | null;
};

export function decidePaystackAttempt(input: {
  orderId: string;
  orderStatus: OrderStatus;
  existingAttempt: AttemptSnapshot | null;
  activeAttempt: AttemptSnapshot | null;
}) {
  if (input.existingAttempt) {
    return input.existingAttempt.orderId === input.orderId
      ? { action: "REUSE" as const, attempt: input.existingAttempt }
      : { action: "REJECT" as const, reason: "This payment key is already in use." };
  }
  if (input.orderStatus !== "PENDING") {
    return { action: "REJECT" as const, reason: "This order can no longer accept payment." };
  }
  if (input.activeAttempt) {
    return { action: "REUSE" as const, attempt: input.activeAttempt };
  }
  return { action: "CREATE" as const };
}

export function paymentDetailsMatch(
  expected: { reference: string; amount: number; currency: string },
  actual: { reference: string; amount: number; currency: string },
) {
  return (
    actual.reference === expected.reference &&
    actual.amount === expected.amount &&
    actual.currency === expected.currency
  );
}

export function classifyPaymentReceipt(
  existing: {
    orderId: string;
    reference: string;
    amount: number;
    currency: string;
  } | null,
  incoming: {
    orderId: string;
    reference: string;
    amount: number;
    currency: string;
  },
) {
  if (!existing) return "NEW" as const;
  if (existing.orderId !== incoming.orderId || existing.reference !== incoming.reference) {
    return "CONFLICT" as const;
  }
  return existing.amount === incoming.amount && existing.currency === incoming.currency
    ? ("DUPLICATE" as const)
    : ("MISMATCH" as const);
}
