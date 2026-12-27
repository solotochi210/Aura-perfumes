import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { revalidateCatalog } from "@/lib/cache-tags";
import { db, dbTransaction, withDatabase } from "@/lib/db";
import {
  notifyAdminOfOrder,
  sendOrderConfirmation,
  sendOrderMailSafely,
  sendPaidReceipt,
  sendTransferNoticeReceived,
} from "@/lib/email";
import { nextInvoiceNumber } from "@/lib/invoice";
import { returnStock, takeStock } from "@/lib/inventory";
import { makePublicRef } from "@/lib/slug";
import {
  classifyPaymentReceipt,
  decidePaystackAttempt,
  paymentDetailsMatch,
} from "@/lib/payment-rules";
import type { CheckoutInput, CheckoutQuoteInput } from "@/lib/validations/checkout";
import type { PaymentMethod } from "@/lib/constants";

const placedInclude = {
  items: {
    include: {
      product: { select: { name: true, sizeMl: true } },
    },
  },
} satisfies Prisma.OrderInclude;

type OrderWithItems = Prisma.OrderGetPayload<{ include: typeof placedInclude }>;
type ActivePaymentMethod = Exclude<PaymentMethod, "WHATSAPP">;

type OrderInput = Omit<CheckoutInput, "checkoutKey" | "quotedTotal" | "deliveryState"> & {
  checkoutKey?: string;
  quotedTotal?: number;
  deliveryState?: string;
};

export type PlacedOrder = {
  id: string;
  publicRef: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  totalAmount: number;
  deliveryFee: number;
  giftCardDiscount: number;
  paymentMethod: PaymentMethod;
  items: { name: string; sizeMl: number; quantity: number; unitPrice: number }[];
};

export class CheckoutPriceChangedError extends Error {
  constructor() {
    super("The order total changed. Review the updated total and try again.");
    this.name = "CheckoutPriceChangedError";
  }
}

function toPlacedOrder(order: OrderWithItems): PlacedOrder {
  return {
    id: order.id,
    publicRef: order.publicRef,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    totalAmount: order.totalAmount,
    deliveryFee: order.deliveryFee,
    giftCardDiscount: order.giftCardDiscount,
    paymentMethod: order.paymentMethod,
    items: order.items.map((item) => ({
      name: item.product.name,
      sizeMl: item.product.sizeMl,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };
}

type CheckoutTotals = {
  items: {
    productId: string;
    name: string;
    sizeMl: number;
    quantity: number;
    unitPrice: number;
    unitCost: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  giftCardDiscount: number;
  giftCardId: string | null;
  totalAmount: number;
};

async function resolveDeliveryFee(
  tx: Prisma.TransactionClient,
  deliveryState: string | undefined,
) {
  if (deliveryState) {
    const rate = await tx.deliveryRate.findUnique({
      where: { state: deliveryState },
      select: { fee: true },
    });
    if (rate) return rate.fee;
  }
  const settings = await tx.settings.findUnique({ where: { id: "default" }, select: { deliveryFee: true } });
  return settings?.deliveryFee ?? 0;
}

async function calculateTotals(
  tx: Prisma.TransactionClient,
  input: {
    items: CheckoutQuoteInput["items"];
    giftCardCode?: string;
    deliveryState?: string;
  },
  includeDeliveryFee = true,
): Promise<CheckoutTotals> {
  const ids = input.items.map((item) => item.productId);
  if (ids.length > 0) {
    await tx.$queryRaw`SELECT "id" FROM "Product" WHERE "id" IN (${Prisma.join(ids)}) FOR UPDATE`;
  }
  const products = await tx.product.findMany({ where: { id: { in: ids } } });
  if (products.length !== new Set(ids).size) {
    throw new Error("One or more perfumes are no longer available.");
  }

  const pendingItems = await tx.orderItem.findMany({
    where: {
      productId: { in: ids },
      order: { stockHeld: false, status: { in: ["PENDING", "AWAITING_CONFIRMATION"] } },
    },
    select: { productId: true, quantity: true },
  });
  const pendingQty = new Map<string, number>();
  for (const item of pendingItems) {
    pendingQty.set(item.productId, (pendingQty.get(item.productId) ?? 0) + item.quantity);
  }

  const byId = new Map(products.map((product) => [product.id, product]));
  const items = input.items.map((item) => {
    const product = byId.get(item.productId);
    const reserved = pendingQty.get(item.productId) ?? 0;
    if (!product || product.stockStatus === "SOLD" || product.stockQty - reserved < item.quantity) {
      throw new Error(`${product?.name ?? "A perfume"} does not have enough stock.`);
    }
    return {
      productId: product.id,
      name: product.name,
      sizeMl: product.sizeMl,
      quantity: item.quantity,
      unitPrice: product.price,
      unitCost: product.costPrice,
    };
  });
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  let giftCardId: string | null = null;
  let giftCardDiscount = 0;
  const giftCode = input.giftCardCode?.trim();
  if (giftCode) {
    const card = await tx.giftCard.findUnique({ where: { code: giftCode.toUpperCase() } });
    if (!card || card.balance <= 0) throw new Error("That gift card cannot be used.");
    giftCardId = card.id;
    giftCardDiscount = Math.min(card.balance, subtotal);
  }

  const deliveryFee = includeDeliveryFee ? await resolveDeliveryFee(tx, input.deliveryState) : 0;
  const totalAmount = subtotal - giftCardDiscount + deliveryFee;
  if (!Number.isSafeInteger(totalAmount) || totalAmount < 0 || totalAmount > 2_000_000_000) {
    throw new Error("This order total is too large.");
  }

  return { items, subtotal, deliveryFee, giftCardDiscount, giftCardId, totalAmount };
}

export async function getCheckoutQuote(input: CheckoutQuoteInput) {
  return dbTransaction(async (tx) => {
    const totals = await calculateTotals(tx, input);
    return {
      items: totals.items.map(({ productId, name, sizeMl, quantity, unitPrice }) => ({
        productId,
        name,
        sizeMl,
        quantity,
        unitPrice,
      })),
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      giftCardDiscount: totals.giftCardDiscount,
      totalAmount: totals.totalAmount,
    };
  });
}

function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function createPendingOrder(
  input: OrderInput,
  extras?: {
    channel?: "WEBSITE" | "WHATSAPP" | "INSTAGRAM" | "STORE";
    customerEmail?: string;
    manualPaid?: boolean;
    adminId?: string;
    includeDeliveryFee?: boolean;
  },
) {
  if (extras?.manualPaid && !extras.adminId) {
    throw new Error("An authenticated admin is required to record a manual sale.");
  }

  let result: { order: OrderWithItems; created: boolean };
  try {
    result = await dbTransaction(async (tx) => {
      if (input.checkoutKey) {
        const existing = await tx.order.findUnique({
          where: { checkoutKey: input.checkoutKey },
          include: placedInclude,
        });
        if (existing) {
          if (existing.paymentMethod !== input.paymentMethod) {
            throw new Error("This checkout already has a different payment method.");
          }
          return { order: existing, created: false };
        }
      }

      const totals = await calculateTotals(tx, input, extras?.includeDeliveryFee !== false);
      if (input.quotedTotal !== undefined && input.quotedTotal !== totals.totalAmount) {
        throw new CheckoutPriceChangedError();
      }

      if (totals.giftCardId && totals.giftCardDiscount > 0) {
        const spent = await tx.giftCard.updateMany({
          where: { id: totals.giftCardId, balance: { gte: totals.giftCardDiscount } },
          data: { balance: { decrement: totals.giftCardDiscount } },
        });
        if (spent.count !== 1) throw new Error("That gift card cannot be used.");
      }

      let publicRef = makePublicRef();
      for (let attempt = 0; attempt < 5; attempt += 1) {
        if (!(await tx.order.findUnique({ where: { publicRef }, select: { id: true } }))) break;
        publicRef = makePublicRef();
      }

      const status = extras?.manualPaid ? "PAID" : "PENDING";
      const created = await tx.order.create({
        data: {
          publicRef,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: (extras?.customerEmail ?? input.customerEmail).trim().toLowerCase(),
          deliveryAddress: input.deliveryAddress,
          deliveryState: input.deliveryState ?? "",
          deliveryFee: totals.deliveryFee,
          giftCardDiscount: totals.giftCardDiscount,
          giftCardId: totals.giftCardId,
          totalAmount: totals.totalAmount,
          status,
          paymentMethod: input.paymentMethod,
          channel: extras?.channel ?? "WEBSITE",
          checkoutKey: input.checkoutKey,
          stockHeld: Boolean(extras?.manualPaid),
          items: {
            create: totals.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              unitCost: item.unitCost,
            })),
          },
        },
        include: placedInclude,
      });

      if (extras?.manualPaid) {
        for (const item of totals.items) {
          await takeStock(tx, item.productId, item.quantity, `Sold ${item.quantity} on ${publicRef}`);
        }
      }

      if (extras?.manualPaid && extras.adminId) {
        await awardCustomerPoints(tx, created);
        await tx.adminAuditLog.create({
          data: {
            adminId: extras.adminId,
            action: "MANUAL_SALE_RECORDED",
            entity: "Order",
            entityId: created.id,
            details: { publicRef, totalAmount: totals.totalAmount },
          },
        });
      }

      return { order: created, created: true };
    });
  } catch (error) {
    if (!input.checkoutKey || !isUniqueConstraintError(error)) throw error;
    const existing = await db.order.findUnique({
      where: { checkoutKey: input.checkoutKey },
      include: placedInclude,
    });
    if (!existing) throw error;
    if (existing.paymentMethod !== input.paymentMethod) {
      throw new Error("This checkout already has a different payment method.");
    }
    result = { order: existing, created: false };
  }

  const placed = toPlacedOrder(result.order);
  if (result.created) {
    await rememberCustomer(result.order);
    if (placed.customerEmail) {
      await sendOrderMailSafely(async () => {
        const invoice = await nextInvoiceNumber(result.order.id, "INVOICE");
        await sendOrderConfirmation(placed, invoice.invoiceNumber);
      });
    }
    if (extras?.manualPaid) await sendPaidNotifications(result.order.id, placed);
    revalidateCatalog();
    revalidatePath("/shop");
    revalidatePath("/");
    revalidatePath("/(storefront)/product/[slug]", "page");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  }
  return { record: result.order, placed, created: result.created };
}

function revalidateOrderSurfaces(orderId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath(`/order/${orderId}`);
  revalidatePath("/admin/products");
  revalidatePath("/admin/customers");
  revalidateCatalog();
  revalidatePath("/", "layout");
  revalidatePath("/shop");
  revalidatePath("/bestsellers");
  revalidatePath("/(storefront)/product/[slug]", "page");
}

async function holdOrderStock(tx: Prisma.TransactionClient, orderId: string) {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.stockHeld) return;
  for (const item of order.items) {
    await takeStock(tx, item.productId, item.quantity, `Sold ${item.quantity} on ${order.publicRef}`);
  }
  await tx.order.update({
    where: { id: orderId },
    data: { stockHeld: true },
  });
}

export async function createManualOrder(input: {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  paymentMethod: ActivePaymentMethod;
  channel: "WHATSAPP" | "INSTAGRAM" | "STORE";
  items: { productId: string; quantity: number }[];
}, adminId: string) {
  const email = input.customerEmail.trim().toLowerCase();
  const placed = await createPendingOrder(
    {
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: email,
      deliveryAddress: "",
      paymentMethod: input.paymentMethod,
      items: input.items,
    },
    {
      channel: input.channel,
      customerEmail: email,
      manualPaid: true,
      adminId,
      includeDeliveryFee: false,
    },
  );
  return placed.record.id;
}

async function rememberCustomer(order: {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}) {
  const phone = order.customerPhone.replace(/\D/g, "");
  if (!phone) return;
  await db.customer.upsert({
    where: { phone },
    update: { name: order.customerName, email: order.customerEmail },
    create: { name: order.customerName, phone, email: order.customerEmail },
  });
}

async function awardCustomerPoints(
  tx: Prisma.TransactionClient,
  order: { customerName: string; customerPhone: string; customerEmail: string; totalAmount: number },
) {
  const phone = order.customerPhone.replace(/\D/g, "");
  if (!phone) return;
  const points = Math.floor(order.totalAmount / 10000);
  await tx.customer.upsert({
    where: { phone },
    update: {
      name: order.customerName,
      email: order.customerEmail,
      points: { increment: points },
    },
    create: {
      name: order.customerName,
      phone,
      email: order.customerEmail,
      points,
    },
  });
}

async function restoreReservation(tx: Prisma.TransactionClient, order: {
  id: string;
  publicRef: string;
  giftCardId: string | null;
  giftCardDiscount: number;
  stockHeld: boolean;
  items: { productId: string; quantity: number }[];
}) {
  if (order.stockHeld) {
    for (const item of order.items) {
      await returnStock(tx, item.productId, item.quantity, `Returned ${item.quantity} from ${order.publicRef}`);
    }
    await tx.order.updateMany({
      where: { id: order.id },
      data: { stockHeld: false },
    });
  }
  if (order.giftCardId && order.giftCardDiscount > 0) {
    await tx.giftCard.updateMany({
      where: { id: order.giftCardId },
      data: { balance: { increment: order.giftCardDiscount } },
    });
  }
}

export async function cancelOrder(orderId: string, adminId?: string) {
  const changed = await dbTransaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!existing) return false;
    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        status: { in: ["PENDING", "AWAITING_CONFIRMATION"] },
      },
      data: { status: "CANCELLED" },
    });
    if (updated.count !== 1) return false;

    await restoreReservation(tx, existing);
    await tx.paymentAttempt.updateMany({
      where: { orderId, status: { in: ["INITIALIZING", "PENDING"] } },
      data: { status: "FAILED" },
    });
    if (adminId) {
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: "ORDER_CANCELLED",
          entity: "Order",
          entityId: orderId,
          details: { publicRef: existing.publicRef },
        },
      });
    }
    return true;
  });

  if (changed) revalidateOrderSurfaces(orderId);
  return changed;
}

export async function reportTransferPaid(orderId: string) {
  return dbTransaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order || order.paymentMethod !== "TRANSFER" || order.channel !== "WEBSITE") {
      return { ok: false as const, reason: "missing" as const };
    }
    if (order.status === "AWAITING_CONFIRMATION") return { ok: true as const, changed: false };
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING", paymentMethod: "TRANSFER" },
      data: { status: "AWAITING_CONFIRMATION" },
    });
    if (updated.count === 1) {
      revalidatePath("/admin");
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${orderId}`);
      revalidatePath(`/order/${orderId}`);
      return { ok: true as const, changed: true, order };
    }
    const current = await tx.order.findUnique({ where: { id: orderId }, select: { status: true } });
    return current?.status === "AWAITING_CONFIRMATION"
      ? { ok: true as const, changed: false }
      : { ok: false as const, reason: "state" as const };
  }).then(async (result) => {
    if (result.ok && result.changed && "order" in result && result.order?.customerEmail) {
      const placed = await db.order.findUnique({
        where: { id: orderId },
        include: placedInclude,
      });
      if (placed) {
        await sendOrderMailSafely(() => sendTransferNoticeReceived(toPlacedOrder(placed)));
      }
    }
    return result.ok
      ? { ok: true as const, changed: result.changed }
      : result;
  });
}

export async function reviewTransferOrder(
  orderId: string,
  decision: "CONFIRM" | "REJECT",
  adminId: string,
) {
  const result = await dbTransaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.paymentMethod !== "TRANSFER" || order.status !== "AWAITING_CONFIRMATION") {
      return { ok: false as const };
    }

    const nextStatus = decision === "CONFIRM" ? "PAID" : "TRANSFER_REJECTED";
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "AWAITING_CONFIRMATION", paymentMethod: "TRANSFER" },
      data: { status: nextStatus },
    });
    if (updated.count !== 1) return { ok: false as const };

    if (decision === "CONFIRM") {
      await holdOrderStock(tx, orderId);
      await awardCustomerPoints(tx, order);
    } else {
      await restoreReservation(tx, order);
    }

    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: decision === "CONFIRM" ? "TRANSFER_CONFIRMED" : "TRANSFER_REJECTED",
        entity: "Order",
        entityId: orderId,
        details: { publicRef: order.publicRef, totalAmount: order.totalAmount },
      },
    });

    return { ok: true as const, paid: decision === "CONFIRM" };
  });

  if (!result.ok) return false;
  revalidateOrderSurfaces(orderId);
  if (result.paid) {
    const order = await db.order.findUnique({ where: { id: orderId }, include: placedInclude });
    if (order) await sendPaidNotifications(orderId, toPlacedOrder(order));
  }
  return true;
}

export async function confirmOrder(orderId: string, adminId: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true, paymentMethod: true },
  });
  if (!order) return { ok: false as const, error: "That order is no longer available." };
  if (order.status === "PAID" || order.status === "FULFILLED") return { ok: true as const };

  if (
    order.paymentMethod === "TRANSFER" &&
    (order.status === "PENDING" || order.status === "AWAITING_CONFIRMATION")
  ) {
    const result = await dbTransaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (
        !current ||
        current.paymentMethod !== "TRANSFER" ||
        (current.status !== "PENDING" && current.status !== "AWAITING_CONFIRMATION")
      ) {
        return { ok: false as const };
      }
      const updated = await tx.order.updateMany({
        where: {
          id: orderId,
          paymentMethod: "TRANSFER",
          status: { in: ["PENDING", "AWAITING_CONFIRMATION"] },
        },
        data: { status: "PAID" },
      });
      if (updated.count !== 1) return { ok: false as const };
      await holdOrderStock(tx, orderId);
      await awardCustomerPoints(tx, current);
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: "TRANSFER_CONFIRMED",
          entity: "Order",
          entityId: orderId,
          details: { publicRef: current.publicRef, totalAmount: current.totalAmount },
        },
      });
      return { ok: true as const };
    });
    if (!result.ok) return { ok: false as const, error: "This transfer is no longer awaiting confirmation." };
    revalidateOrderSurfaces(orderId);
    const paid = await db.order.findUnique({ where: { id: orderId }, include: placedInclude });
    if (paid) await sendPaidNotifications(orderId, toPlacedOrder(paid));
    return { ok: true as const };
  }

  return { ok: false as const, error: "This order cannot be confirmed until payment is received." };
}

export async function deleteOrder(orderId: string, adminId: string) {
  const deleted = await dbTransaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) return false;

    await restoreReservation(tx, order);

    if (order.status === "PAID" || order.status === "FULFILLED") {
      const phone = order.customerPhone.replace(/\D/g, "");
      const points = Math.floor(order.totalAmount / 10000);
      if (phone && points > 0) {
        const customer = await tx.customer.findUnique({
          where: { phone },
          select: { points: true },
        });
        if (customer) {
          await tx.customer.update({
            where: { phone },
            data: { points: Math.max(0, customer.points - points) },
          });
        }
      }
    }

    await tx.order.delete({ where: { id: orderId } });
    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: "ORDER_DELETED",
        entity: "Order",
        entityId: orderId,
        details: { publicRef: order.publicRef, status: order.status },
      },
    });
    return true;
  });

  if (deleted) revalidateOrderSurfaces(orderId);
  return deleted;
}

export async function fulfillOrder(orderId: string, adminId: string) {
  const updated = await dbTransaction(async (tx) => {
    const result = await tx.order.updateMany({
      where: { id: orderId, status: "PAID" },
      data: { status: "FULFILLED" },
    });
    if (result.count !== 1) return false;
    await tx.adminAuditLog.create({
      data: { adminId, action: "ORDER_FULFILLED", entity: "Order", entityId: orderId },
    });
    return true;
  });
  if (updated) {
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/order/${orderId}`);
  }
  return updated;
}

async function sendPaidNotifications(orderId: string, placed: PlacedOrder) {
  await sendOrderMailSafely(async () => {
    const receipt = await nextInvoiceNumber(orderId, "RECEIPT");
    await sendPaidReceipt(placed, receipt.invoiceNumber);
  });
  await sendOrderMailSafely(() => notifyAdminOfOrder(placed, "Payment received"));
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath(`/order/${orderId}`);
}

export async function createPaystackAttempt(orderId: string, idempotencyKey: string) {
  try {
    return await dbTransaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });
      if (!order || order.paymentMethod !== "PAYSTACK") {
        throw new Error("This order is not eligible for Paystack.");
      }

      const existing = await tx.paymentAttempt.findUnique({ where: { idempotencyKey } });
      const active =
        !existing && order.status === "PENDING"
          ? await tx.paymentAttempt.findFirst({
              where: { orderId, status: { in: ["INITIALIZING", "PENDING"] } },
            })
          : null;
      const decision = decidePaystackAttempt({
        orderId,
        orderStatus: order.status,
        existingAttempt: existing,
        activeAttempt: active,
      });
      if (decision.action === "REUSE") return { attempt: decision.attempt, reused: true };
      if (decision.action === "REJECT") throw new Error(decision.reason);

      const reference = `aurane_${crypto.randomUUID().replace(/-/g, "")}`;
      const attempt = await tx.paymentAttempt.create({
        data: {
          orderId,
          reference,
          idempotencyKey,
          amount: order.totalAmount,
          currency: "NGN",
        },
      });
      const linked = await tx.order.updateMany({
        where: { id: orderId, status: "PENDING", paystackRef: null },
        data: { paystackRef: reference },
      });
      if (linked.count !== 1) throw new Error("This order already has a payment reference.");
      return { attempt, reused: false };
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;
    const existing = await db.paymentAttempt.findUnique({ where: { idempotencyKey } });
    if (existing?.orderId === orderId) return { attempt: existing, reused: true };
    throw error;
  }
}

export async function savePaystackAuthorization(attemptId: string, authorizationUrl: string) {
  await db.paymentAttempt.updateMany({
    where: { id: attemptId, status: "INITIALIZING" },
    data: { status: "PENDING", authorizationUrl },
  });
  const attempt = await db.paymentAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt) throw new Error("The payment attempt could not be found.");
  return attempt;
}

export async function failPaystackAttempt(attemptId: string) {
  const attempt = await db.paymentAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt) return false;
  await dbTransaction(async (tx) => {
    const current = await tx.paymentAttempt.findUnique({ where: { id: attemptId } });
    if (!current || current.status === "SUCCESS" || current.status === "REFUND_REQUIRED") return;
    await tx.paymentAttempt.updateMany({
      where: { id: attemptId, status: { in: ["INITIALIZING", "PENDING"] } },
      data: { status: "FAILED" },
    });
    const order = await tx.order.findUnique({
      where: { id: current.orderId },
      include: { items: true },
    });
    if (!order) return;
    const cancelled = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
    if (cancelled.count === 1) await restoreReservation(tx, order);
  });
  revalidateOrderSurfaces(attempt.orderId);
  return true;
}

export async function failPaystackByReference(reference: string) {
  const attempt = await db.paymentAttempt.findUnique({ where: { reference }, select: { id: true } });
  return attempt ? failPaystackAttempt(attempt.id) : false;
}

export async function markPaidByReference(
  reference: string,
  amount: number,
  currency: string,
  providerTransactionId: string,
) {
  try {
    const result = await dbTransaction(async (tx) => {
      const attempt = await tx.paymentAttempt.findUnique({ where: { reference } });
      const order = attempt
        ? await tx.order.findUnique({ where: { id: attempt.orderId }, include: placedInclude })
        : await tx.order.findUnique({ where: { paystackRef: reference }, include: placedInclude });
      if (!order) return { ok: false as const, reason: "missing" as const };
      if (order.paymentMethod !== "PAYSTACK" || order.paystackRef !== reference) {
        return { ok: false as const, reason: "reference" as const };
      }
      if (!providerTransactionId || !Number.isSafeInteger(amount) || amount < 0) {
        return { ok: false as const, reason: "transaction" as const };
      }

      const duplicate = await tx.paymentReceipt.findUnique({
        where: { providerTransactionId },
      });
      if (duplicate) {
        const duplicateKind = classifyPaymentReceipt(duplicate, {
          orderId: order.id,
          reference,
          amount,
          currency,
        });
        if (duplicateKind === "CONFLICT") {
          return { ok: false as const, reason: "transaction" as const };
        }
        if (duplicateKind === "DUPLICATE") {
          return { ok: true as const, orderId: order.id, changed: false };
        }
        await tx.paymentReceipt.update({
          where: { id: duplicate.id },
          data: { status: "REFUND_REQUIRED" },
        });
        await tx.order.update({ where: { id: order.id }, data: { refundRequired: true } });
        if (attempt) {
          await tx.paymentAttempt.update({
            where: { id: attempt.id },
            data: { status: "REFUND_REQUIRED", verifiedAt: new Date() },
          });
        }
        return {
          ok: false as const,
          orderId: order.id,
          reason: duplicate.amount !== amount ? ("amount" as const) : ("currency" as const),
        };
      }

      const expectedAmount = attempt?.amount ?? order.totalAmount;
      const expectedCurrency = attempt?.currency ?? "NGN";
      const validPayment =
        paymentDetailsMatch(
          { reference, amount: expectedAmount, currency: expectedCurrency },
          { reference, amount, currency },
        ) &&
        amount === order.totalAmount &&
        currency === "NGN";

      if (!validPayment) {
        await tx.paymentReceipt.create({
          data: {
            orderId: order.id,
            attemptId: attempt?.id,
            providerTransactionId,
            reference,
            amount,
            currency,
            status: "REFUND_REQUIRED",
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { refundRequired: true },
        });
        if (attempt) {
          await tx.paymentAttempt.update({
            where: { id: attempt.id },
            data: { status: "REFUND_REQUIRED", verifiedAt: new Date() },
          });
        }
        return {
          ok: false as const,
          orderId: order.id,
          reason: amount !== expectedAmount ? ("amount" as const) : ("currency" as const),
        };
      }

      const canApply = order.status === "PENDING";
      const receipt = await tx.paymentReceipt.create({
        data: {
          orderId: order.id,
          attemptId: attempt?.id,
          providerTransactionId,
          reference,
          amount,
          currency,
          status: canApply ? "APPLIED" : "REFUND_REQUIRED",
        },
      });

      if (!canApply) {
        await tx.order.update({ where: { id: order.id }, data: { refundRequired: true } });
        if (attempt) {
          await tx.paymentAttempt.update({
            where: { id: attempt.id },
            data: { status: "REFUND_REQUIRED", verifiedAt: new Date() },
          });
        }
        return { ok: true as const, orderId: order.id, changed: false };
      }

      const transitioned = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING", paymentMethod: "PAYSTACK", paystackRef: reference },
        data: { status: "PAID" },
      });
      if (transitioned.count !== 1) {
        const current = await tx.order.findUnique({ where: { id: order.id } });
        await tx.paymentReceipt.update({
          where: { id: receipt.id },
          data: { status: "REFUND_REQUIRED" },
        });
        await tx.order.update({ where: { id: order.id }, data: { refundRequired: true } });
        if (attempt) {
          await tx.paymentAttempt.update({
            where: { id: attempt.id },
            data: { status: "REFUND_REQUIRED", verifiedAt: new Date() },
          });
        }
        return current
          ? { ok: true as const, orderId: order.id, changed: false }
          : { ok: false as const, reason: "state" as const };
      }

      if (attempt) {
        await tx.paymentAttempt.update({
          where: { id: attempt.id },
          data: { status: "SUCCESS", verifiedAt: new Date() },
        });
      }
      await holdOrderStock(tx, order.id);
      await awardCustomerPoints(tx, order);
      return { ok: true as const, orderId: order.id, changed: true };
    });

    if (result.ok && result.changed) {
      revalidateOrderSurfaces(result.orderId);
      const order = await db.order.findUnique({ where: { id: result.orderId }, include: placedInclude });
      if (order) await sendPaidNotifications(order.id, toPlacedOrder(order));
    } else if (result.ok || result.reason === "amount" || result.reason === "currency") {
      revalidatePath("/admin");
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${result.orderId}`);
      revalidatePath(`/order/${result.orderId}`);
    }
    return result;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const duplicate = await db.paymentReceipt.findUnique({ where: { providerTransactionId } });
      if (duplicate) {
        const duplicateKind = classifyPaymentReceipt(duplicate, {
          orderId: duplicate.orderId,
          reference,
          amount,
          currency,
        });
        if (duplicateKind === "DUPLICATE") {
          return { ok: true as const, orderId: duplicate.orderId, changed: false };
        }
        if (duplicateKind === "CONFLICT") throw error;
        await dbTransaction(async (tx) => {
          await tx.paymentReceipt.update({
            where: { id: duplicate.id },
            data: { status: "REFUND_REQUIRED" },
          });
          await tx.order.update({
            where: { id: duplicate.orderId },
            data: { refundRequired: true },
          });
          if (duplicate.attemptId) {
            await tx.paymentAttempt.updateMany({
              where: { id: duplicate.attemptId },
              data: { status: "REFUND_REQUIRED", verifiedAt: new Date() },
            });
          }
        });
        revalidatePath("/admin");
        revalidatePath("/admin/orders");
        revalidatePath(`/admin/orders/${duplicate.orderId}`);
        revalidatePath(`/order/${duplicate.orderId}`);
        return {
          ok: false as const,
          orderId: duplicate.orderId,
          reason: duplicate.amount !== amount ? ("amount" as const) : ("currency" as const),
        };
      }
    }
    throw error;
  }
}

export async function getPublicOrder(id: string) {
  const order = await withDatabase(null, () =>
    db.order.findUnique({
      where: { id },
      include: placedInclude,
    }),
  );
  if (!order) return null;
  return {
    id: order.id,
    publicRef: order.publicRef,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    totalAmount: order.totalAmount,
    deliveryFee: order.deliveryFee,
    giftCardDiscount: order.giftCardDiscount,
    deliveryAddress: order.deliveryAddress,
    paymentMethod: order.paymentMethod,
    status: order.status,
    paystackRef: order.paystackRef,
    refundRequired: order.refundRequired,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      name: item.product.name,
      sizeMl: item.product.sizeMl,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };
}
