ALTER TABLE "Order" ADD COLUMN "deliveryState" TEXT NOT NULL DEFAULT '';
CREATE INDEX "Order_deliveryState_idx" ON "Order"("deliveryState");

CREATE TABLE "DeliveryRate" (
    "id" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "fee" INTEGER NOT NULL,

    CONSTRAINT "DeliveryRate_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DeliveryRate_state_key" ON "DeliveryRate"("state");

CREATE TABLE "Enquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Enquiry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Enquiry_createdAt_idx" ON "Enquiry"("createdAt");
