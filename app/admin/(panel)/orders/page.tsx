import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { ManualOrderForm } from "@/components/admin/manual-order-form";
import { OrderActions } from "@/components/admin/order-actions";
import { OrderFilters } from "@/components/admin/order-filters";
import { ORDER_STATUS_LABELS, PAYMENT_LABELS, type OrderStatus, type PaymentMethod } from "@/lib/constants";
import { formatDate, formatNaira } from "@/lib/money";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function clean(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() || undefined;
}

function parseDate(value: string | undefined, endOfDay = false) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day, ...(endOfDay ? [23, 59, 59, 999] : [0, 0, 0, 0]));
  return date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day
    ? undefined
    : date;
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const status = clean(params.status);
  const from = clean(params.from);
  const to = clean(params.to);
  const refundOnly = clean(params.refund) === "1";
  const requestedPage = Number(clean(params.page) ?? "1");
  const pageSize = 50;
  const allowed = [
    "PENDING",
    "AWAITING_CONFIRMATION",
    "PAID",
    "FULFILLED",
    "TRANSFER_REJECTED",
    "CANCELLED",
  ] as const;
  const statusFilter = allowed.find((item) => item === status);

  const createdAt: { gte?: Date; lte?: Date } = {};
  const startDate = parseDate(from);
  const endDate = parseDate(to, true);
  if (startDate) createdAt.gte = startDate;
  if (endDate) createdAt.lte = endDate;
  const where = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(startDate || endDate ? { createdAt } : {}),
    ...(refundOnly ? { refundRequired: true } : {}),
  };
  const safeRequestedPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [totalCount, requestedOrders, products] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: pageSize,
      skip: (safeRequestedPage - 1) * pageSize,
    }),
    db.product.findMany({
      where: { stockStatus: { not: "SOLD" }, stockQty: { gt: 0 } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, stockQty: true, images: true },
    }),
  ]);
  const pageCount = Math.ceil(totalCount / pageSize);
  const page = Math.min(safeRequestedPage, Math.max(pageCount, 1));
  const orders =
    page === safeRequestedPage || totalCount === 0
      ? requestedOrders
      : await db.order.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: pageSize,
          skip: (page - 1) * pageSize,
        });

  return (
    <div>
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Sales</p>
        <h1 className="font-serif text-4xl">Orders</h1>
      </header>
      <Suspense fallback={null}>
        <OrderFilters />
      </Suspense>
      <ManualOrderForm products={products} />
      <p className="mb-4 text-xs text-muted">{totalCount} matching orders</p>
      {orders.length === 0 ? (
        <p className="border border-line px-6 py-16 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
          No orders in this view.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ref</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="sticky right-0 z-10 bg-cream-deep">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <Link href={`/admin/orders/${order.id}`} className="underline-offset-4 hover:underline">
                    {order.publicRef}
                  </Link>
                </TableCell>
                <TableCell>
                  <p>{order.customerName}</p>
                  <p className="text-xs text-muted">{order.customerPhone}</p>
                </TableCell>
                <TableCell>{formatNaira(order.totalAmount)}</TableCell>
                <TableCell>{PAYMENT_LABELS[order.paymentMethod as PaymentMethod]}</TableCell>
                <TableCell className="text-xs uppercase tracking-[0.12em]">{order.channel}</TableCell>
                <TableCell>
                  <Badge>{ORDER_STATUS_LABELS[order.status as OrderStatus]}</Badge>
                  {order.refundRequired ? (
                    <span className="ml-2 text-xs font-medium text-danger">Refund review</span>
                  ) : null}
                </TableCell>
                <TableCell>{formatDate(order.createdAt)}</TableCell>
                <TableCell className="sticky right-0 bg-paper">
                  <OrderActions
                    id={order.id}
                    status={order.status as OrderStatus}
                    paymentMethod={order.paymentMethod as PaymentMethod}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {pageCount > 1 ? (
        <nav aria-label="Order pages" className="mt-8 flex items-center justify-center gap-5 text-sm">
          {page > 1 ? (
            <Link href={orderPageHref(page - 1, statusFilter, from, to, refundOnly)} className="inline-flex min-h-11 items-center underline">
              Previous
            </Link>
          ) : <span className="text-muted">Previous</span>}
          <span className="text-muted">Page {page} of {pageCount}</span>
          {page < pageCount ? (
            <Link href={orderPageHref(page + 1, statusFilter, from, to, refundOnly)} className="inline-flex min-h-11 items-center underline">
              Next
            </Link>
          ) : <span className="text-muted">Next</span>}
        </nav>
      ) : null}
    </div>
  );
}

function orderPageHref(
  page: number,
  status: OrderStatus | undefined,
  from: string | undefined,
  to: string | undefined,
  refundOnly: boolean,
) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (refundOnly) params.set("refund", "1");
  params.set("page", String(page));
  return `/admin/orders?${params.toString()}`;
}
