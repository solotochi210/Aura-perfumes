-- CreateTable
CREATE TABLE "ScentOfDay" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "productId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScentOfDay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScentOfDay_productId_key" ON "ScentOfDay"("productId");

-- AddForeignKey
ALTER TABLE "ScentOfDay" ADD CONSTRAINT "ScentOfDay_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
