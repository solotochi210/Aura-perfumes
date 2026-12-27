import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import type { Prisma } from "@prisma/client";
import { POST as paystackWebhook } from "@/app/api/webhooks/paystack/route";
import { isConfiguredAdmin } from "@/lib/admin-identity";
import { takeStock } from "@/lib/inventory";
import {
  classifyPaymentReceipt,
  decidePaystackAttempt,
  paymentDetailsMatch,
} from "@/lib/payment-rules";
import { verifyPaystackSignature } from "@/lib/paystack";
import { withDatabase } from "@/lib/db";

test("payment verification rejects a wrong reference, amount, or currency", () => {
  const expected = { reference: "aurane_ref_1", amount: 125000, currency: "NGN" };
  assert.equal(paymentDetailsMatch(expected, expected), true);
  assert.equal(paymentDetailsMatch(expected, { ...expected, amount: 1 }), false);
  assert.equal(paymentDetailsMatch(expected, { ...expected, currency: "USD" }), false);
  assert.equal(paymentDetailsMatch(expected, { ...expected, reference: "another-order" }), false);
});

test("a forged Paystack webhook is rejected before touching order state", async () => {
  const oldSecret = process.env.PAYSTACK_SECRET_KEY;
  process.env.PAYSTACK_SECRET_KEY = "test-only-secret";
  try {
    const response = await paystackWebhook(
      new Request("https://aurane.test/api/webhooks/paystack", {
        method: "POST",
        headers: { "x-paystack-signature": "0".repeat(128) },
        body: JSON.stringify({
          event: "charge.success",
          data: { id: 12, reference: "fake", amount: 100, currency: "NGN", status: "success" },
        }),
      }),
    );
    assert.equal(response.status, 401);
  } finally {
    if (oldSecret === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = oldSecret;
  }
});

test("a repeated signed gateway transaction is idempotent", () => {
  const receipt = {
    orderId: "order-1",
    reference: "aurane_ref_1",
    amount: 125000,
    currency: "NGN",
  };
  assert.equal(classifyPaymentReceipt(receipt, receipt), "DUPLICATE");
  assert.equal(classifyPaymentReceipt(receipt, { ...receipt, amount: 1 }), "MISMATCH");
});

test("double-clicks reuse a payment attempt and block a second pending attempt", () => {
  const attempt = {
    id: "attempt-1",
    orderId: "order-1",
    idempotencyKey: "checkout-1",
    reference: "aurane_test",
    amount: 15000,
    status: "PENDING" as const,
    authorizationUrl: "https://checkout.paystack.com/example",
  };
  assert.equal(
    decidePaystackAttempt({
      orderId: "order-1",
      orderStatus: "PENDING",
      existingAttempt: attempt,
      activeAttempt: null,
    }).action,
    "REUSE",
  );
  assert.equal(
    decidePaystackAttempt({
      orderId: "order-1",
      orderStatus: "PENDING",
      existingAttempt: null,
      activeAttempt: attempt,
    }).action,
    "REUSE",
  );
  assert.equal(
    decidePaystackAttempt({
      orderId: "order-1",
      orderStatus: "PAID",
      existingAttempt: null,
      activeAttempt: null,
    }).action,
    "REJECT",
  );
});

test("admin identity rejects non-owner sessions", () => {
  const oldEmail = process.env.ADMIN_EMAIL;
  process.env.ADMIN_EMAIL = "owner@aurane.example";
  try {
    assert.equal(isConfiguredAdmin("intruder@aurane.example"), false);
    assert.equal(isConfiguredAdmin("OWNER@AURANE.EXAMPLE"), true);
  } finally {
    if (oldEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = oldEmail;
  }
});

test("unavailable database reads return their fallback without retrying", async () => {
  const oldDatabaseUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "postgresql://test.invalid/test";
  let attempts = 0;
  try {
    const result = await withDatabase("fallback", async () => {
      attempts += 1;
      throw Object.assign(new Error("Can't reach database server"), { code: "P1001" });
    });

    assert.equal(result, "fallback");
    assert.equal(attempts, 1);
  } finally {
    if (oldDatabaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = oldDatabaseUrl;
  }
});

test("concurrent reservations cannot sell the last item twice", async () => {
  let stock = 1;
  let historyEntries = 0;
  const tx = {
    product: {
      findUnique: async () => ({ name: "Last bottle" }),
    },
    productHistory: {
      create: async () => {
        historyEntries += 1;
      },
    },
    $executeRaw: async (strings: TemplateStringsArray, ...values: unknown[]) => {
      assert.match(strings.join(" "), /"stockQty" >=/);
      const requested = Number(values[0]);
      if (stock < requested) return 0;
      stock -= requested;
      return 1;
    },
  } as unknown as Prisma.TransactionClient;

  const results = await Promise.allSettled([
    takeStock(tx, "product-1", 1, "First checkout"),
    takeStock(tx, "product-1", 1, "Second checkout"),
  ]);

  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(results.filter((result) => result.status === "rejected").length, 1);
  assert.equal(stock, 0);
  assert.equal(historyEntries, 1);
});

test("Paystack signatures cover the exact raw webhook body", () => {
  const oldSecret = process.env.PAYSTACK_SECRET_KEY;
  process.env.PAYSTACK_SECRET_KEY = "test-only-secret";
  const raw = "{\"event\":\"charge.success\"}";
  try {
    const signature = createHmac("sha512", "test-only-secret").update(raw).digest("hex");
    assert.equal(verifyPaystackSignature(raw, signature), true);
    assert.equal(verifyPaystackSignature(`${raw} `, signature), false);
  } finally {
    if (oldSecret === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = oldSecret;
  }
});
