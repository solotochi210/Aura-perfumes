ALTER TYPE "OrderStatus" ADD VALUE 'AWAITING_CONFIRMATION';
ALTER TYPE "OrderStatus" ADD VALUE 'TRANSFER_REJECTED';

CREATE TYPE "PaymentAttemptStatus" AS ENUM (
  'INITIALIZING',
  'PENDING',
  'SUCCESS',
  'FAILED',
  'REFUND_REQUIRED'
);

CREATE TYPE "PaymentReceiptStatus" AS ENUM ('APPLIED', 'REFUND_REQUIRED');

ALTER TABLE "Order"
  ADD COLUMN "deliveryAddress" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "deliveryFee" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "giftCardDiscount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "giftCardId" TEXT,
  ADD COLUMN "checkoutKey" TEXT,
  ADD COLUMN "refundRequired" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "Order_checkoutKey_key" ON "Order"("checkoutKey");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
CREATE INDEX "Order_refundRequired_createdAt_idx" ON "Order"("refundRequired", "createdAt");

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_giftCardId_fkey"
  FOREIGN KEY ("giftCardId") REFERENCES "GiftCard"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "PaymentAttempt" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'NGN',
  "status" "PaymentAttemptStatus" NOT NULL DEFAULT 'INITIALIZING',
  "authorizationUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "verifiedAt" TIMESTAMP(3),
  CONSTRAINT "PaymentAttempt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PaymentAttempt_reference_key" ON "PaymentAttempt"("reference");
CREATE UNIQUE INDEX "PaymentAttempt_idempotencyKey_key" ON "PaymentAttempt"("idempotencyKey");
CREATE INDEX "PaymentAttempt_orderId_status_createdAt_idx"
  ON "PaymentAttempt"("orderId", "status", "createdAt");

ALTER TABLE "PaymentAttempt"
  ADD CONSTRAINT "PaymentAttempt_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "PaymentReceipt" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "attemptId" TEXT,
  "providerTransactionId" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL,
  "status" "PaymentReceiptStatus" NOT NULL DEFAULT 'APPLIED',
  "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentReceipt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PaymentReceipt_providerTransactionId_key"
  ON "PaymentReceipt"("providerTransactionId");
CREATE INDEX "PaymentReceipt_orderId_status_receivedAt_idx"
  ON "PaymentReceipt"("orderId", "status", "receivedAt");

ALTER TABLE "PaymentReceipt"
  ADD CONSTRAINT "PaymentReceipt_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentReceipt"
  ADD CONSTRAINT "PaymentReceipt_attemptId_fkey"
  FOREIGN KEY ("attemptId") REFERENCES "PaymentAttempt"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "AdminAuditLog" (
  "id" TEXT NOT NULL,
  "adminId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "entity" TEXT NOT NULL,
  "entityId" TEXT,
  "details" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AdminAuditLog_adminId_createdAt_idx" ON "AdminAuditLog"("adminId", "createdAt");
CREATE INDEX "AdminAuditLog_entity_entityId_createdAt_idx"
  ON "AdminAuditLog"("entity", "entityId", "createdAt");

ALTER TABLE "AdminAuditLog"
  ADD CONSTRAINT "AdminAuditLog_adminId_fkey"
  FOREIGN KEY ("adminId") REFERENCES "AdminUser"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Settings"
  ADD COLUMN "deliveryFee" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "Product_stockStatus_stockQty_idx" ON "Product"("stockStatus", "stockQty");
CREATE INDEX "Product_category_price_idx" ON "Product"("category", "price");
CREATE INDEX "Product_price_idx" ON "Product"("price");

ALTER TABLE "Settings"
  ALTER COLUMN "businessName" SET DEFAULT 'Aurane',
  ALTER COLUMN "tagline" SET DEFAULT 'Giving you compliments in a bottle';

UPDATE "Settings"
SET "businessName" = 'Aurane',
    "tagline" = 'Giving you compliments in a bottle'
WHERE "businessName" = 'Ojoma';

UPDATE "Settings"
SET "bankName" = '',
    "accountName" = '',
    "accountNumber" = ''
WHERE "accountNumber" = '0000000000'
   OR "bankName" = 'Your bank';
