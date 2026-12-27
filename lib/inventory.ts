import type { Prisma } from "@prisma/client";

type Tx = Prisma.TransactionClient;

export async function takeStock(tx: Tx, productId: string, quantity: number, note: string) {
  const product = await tx.product.findUnique({ where: { id: productId } });
  const taken = await tx.$executeRaw`
    UPDATE "Product"
    SET "stockQty" = "stockQty" - ${quantity},
        "stockStatus" = CASE
          WHEN "stockQty" - ${quantity} = 0 THEN 'OUT_OF_STOCK'::"StockStatus"
          ELSE 'IN_STOCK'::"StockStatus"
        END
    WHERE "id" = ${productId}
      AND "stockStatus" <> 'SOLD'::"StockStatus"
      AND "stockQty" >= ${quantity}
  `;
  if (taken !== 1) {
    throw new Error(`${product?.name ?? "A perfume"} does not have enough stock.`);
  }
  await tx.productHistory.create({ data: { productId, note } });
}

export async function returnStock(tx: Tx, productId: string, quantity: number, note: string) {
  const returned = await tx.$executeRaw`
    UPDATE "Product"
    SET "stockQty" = "stockQty" + ${quantity},
        "stockStatus" = CASE
          WHEN "stockStatus" = 'SOLD'::"StockStatus" THEN "stockStatus"
          ELSE 'IN_STOCK'::"StockStatus"
        END
    WHERE "id" = ${productId}
  `;
  if (returned !== 1) return;
  await tx.productHistory.create({ data: { productId, note } });
}
