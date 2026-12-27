import { db } from "@/lib/db";
import { perfumeReceiptName } from "@/lib/receipt";

export async function findTrackedOrder(orderNumber: string, email: string) {
  const reference = orderNumber.trim().toUpperCase();
  const order = await db.order.findFirst({
    where: {
      customerEmail: { equals: email.trim().toLowerCase(), mode: "insensitive" },
      OR: [{ publicRef: reference }, { invoices: { some: { invoiceNumber: reference } } }],
    },
    select: {
      publicRef: true,
      status: true,
      paymentMethod: true,
      totalAmount: true,
      deliveryState: true,
      createdAt: true,
      updatedAt: true,
      items: {
        select: { quantity: true, product: { select: { name: true, sizeMl: true } } },
      },
    },
  });
  if (!order) return null;
  return {
    publicRef: order.publicRef,
    status: order.status,
    paymentMethod: order.paymentMethod,
    totalAmount: order.totalAmount,
    deliveryState: order.deliveryState,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => ({ name: perfumeReceiptName(item.product), quantity: item.quantity })),
  };
}

export type TrackedOrder = NonNullable<Awaited<ReturnType<typeof findTrackedOrder>>>;
