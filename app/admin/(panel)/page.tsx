import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { EnquiryTable } from "@/components/admin/enquiry-table";
import { OrderActions } from "@/components/admin/order-actions";
import { getBusinessReport, getDashboardMetrics } from "@/lib/analytics";
import { countOpenEnquiries, listOpenEnquiries } from "@/lib/enquiries";
import { getPublicSettings } from "@/lib/settings";
import { ORDER_STATUS_LABELS, PAYMENT_LABELS, type OrderStatus } from "@/lib/constants";
import { formatDate, formatNaira } from "@/lib/money";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const periodParam = Array.isArray(params.period) ? params.period[0] : params.period;
  const period = periodParam === "day" || periodParam === "week" ? periodParam : "month";
  const [metrics, settings, report, openEnquiries, openEnquiryCount] = await Promise.all([
    getDashboardMetrics(),
    getPublicSettings(),
    getBusinessReport(period),
    listOpenEnquiries(),
    countOpenEnquiries(),
  ]);
  const bankTransferUnavailable =
    !settings.bankName.trim() || !settings.accountName.trim() || !settings.accountNumber.trim();
  const paystackUnavailable = !process.env.PAYSTACK_SECRET_KEY;

  const cards: { label: string; value: string; hint?: string; href?: string }[] = [
    { label: "Revenue this month", value: formatNaira(metrics.revenueMonth) },
    { label: "Profit this month", value: formatNaira(metrics.profitMonth) },
    { label: "Orders this month", value: String(metrics.orderCountMonth) },
    { label: "Unique customers", value: String(metrics.uniqueCustomers) },
    {
      label: "Conversion this month",
      value: `${metrics.conversionRate}%`,
      hint: `${metrics.visitorsThisMonth} visits · paid orders ÷ visits`,
    },
    {
      label: "Refund review",
      value: String(metrics.refundReviewCount),
      hint: "Payments needing manual review",
      href: "/admin/orders?refund=1",
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Overview</p>
        <h1 className="font-serif text-4xl">The atelier</h1>
      </header>
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Customer enquiries</h2>
          <Link href="/admin/enquiries" className="text-xs uppercase tracking-[0.16em] text-brass-deep">
            {openEnquiryCount === 1 ? "1 new message" : `${openEnquiryCount} new messages`}
          </Link>
        </div>
        {openEnquiries.length === 0 ? (
          <p className="border border-line px-6 py-10 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
            New customer messages will appear here.
          </p>
        ) : (
          <EnquiryTable enquiries={openEnquiries} />
        )}
      </section>
      {bankTransferUnavailable || paystackUnavailable ? (
        <p className="border border-brass/40 bg-paper px-5 py-4 text-sm leading-6 rounded-2xl shadow-soft">
          {bankTransferUnavailable ? "Bank transfer is unavailable until real account details are saved. " : ""}
          {paystackUnavailable ? "Paystack is unavailable until its secret key is configured in the deployment environment. " : ""}
          <Link href="/admin/settings" className="underline underline-offset-4">
            Configure bank details in Settings
          </Link>
        </p>
      ) : null}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {cards.map((card) => {
          const content = (
            <Card className="h-full p-5">
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{card.label}</p>
              <p className="mt-3 font-serif text-3xl">{card.value}</p>
              {card.hint ? <p className="mt-2 text-xs text-muted">{card.hint}</p> : null}
            </Card>
          );
          return card.href ? (
            <Link key={card.label} href={card.href} aria-label={`${card.label}: ${card.value}`}>
              {content}
            </Link>
          ) : (
            <div key={card.label}>{content}</div>
          );
        })}
      </section>
      <section>
        <h2 className="mb-4 font-serif text-2xl">Revenue and profit</h2>
        <RevenueChart data={metrics.trend} />
      </section>
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-2xl">Business report</h2>
          <div className="flex gap-2 text-xs uppercase tracking-[0.14em]">
            {(
              [
                ["day", "Daily"],
                ["week", "Weekly"],
                ["month", "Monthly"],
              ] as const
            ).map(([value, label]) => (
              <Link
                key={value}
                href={value === "month" ? "/admin" : `/admin?period=${value}`}
                className={period === value ? "btn-primary px-3 py-2" : "border border-line px-3 py-2 rounded-2xl bg-paper shadow-soft"}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Sales</p>
            <p className="mt-3 font-serif text-3xl">{formatNaira(report.revenue)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Expenses</p>
            <p className="mt-3 font-serif text-3xl">{formatNaira(report.expenses)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Profit</p>
            <p className="mt-3 font-serif text-3xl">{formatNaira(report.profit)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Paid orders</p>
            <p className="mt-3 font-serif text-3xl">{report.orders}</p>
          </Card>
        </div>
        <div className="mt-4">
          <h3 className="mb-3 font-serif text-xl">Best sellers</h3>
          {report.bestSellers.length === 0 ? (
            <p className="text-sm text-muted">No paid sales in this period.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {report.bestSellers.map((item) => (
                <li key={item.name} className="flex items-center justify-between border-b border-line py-2">
                  <span>{item.name}</span>
                  <span className="text-muted">
                    {item.quantity} sold · {formatNaira(item.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Pending transfers</h2>
          <Link href="/admin/orders?status=AWAITING_CONFIRMATION" className="text-xs uppercase tracking-[0.16em] text-brass-deep">
            Review transfers
          </Link>
        </div>
        {metrics.pendingTransfers.length === 0 ? (
          <p className="border border-line px-6 py-10 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
            No pending bank transfers.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ref</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="sticky right-0 z-10 bg-cream-deep">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.pendingTransfers.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link href={`/admin/orders/${order.id}`} className="underline-offset-4 hover:underline">
                      {order.publicRef}
                    </Link>
                  </TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{formatNaira(order.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge>{ORDER_STATUS_LABELS[order.status as OrderStatus]}</Badge>
                  </TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell className="sticky right-0 bg-paper">
                    <OrderActions
                      id={order.id}
                      status={order.status as OrderStatus}
                      paymentMethod={order.paymentMethod}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs uppercase tracking-[0.16em] text-brass-deep">
            All orders
          </Link>
        </div>
        {metrics.recent.length === 0 ? (
          <p className="border border-line px-6 py-12 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
            Orders will gather here.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ref</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="sticky right-0 z-10 bg-cream-deep">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.recent.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link href={`/admin/orders/${order.id}`} className="underline-offset-4 hover:underline">
                      {order.publicRef}
                    </Link>
                  </TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{formatNaira(order.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge>{ORDER_STATUS_LABELS[order.status as OrderStatus]}</Badge>
                    <span className="ml-2 text-xs text-muted">{PAYMENT_LABELS[order.paymentMethod]}</span>
                    {order.refundRequired ? (
                      <span className="ml-2 text-xs font-medium text-danger">Refund review</span>
                    ) : null}
                  </TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell className="sticky right-0 bg-paper">
                    <OrderActions
                      id={order.id}
                      status={order.status as OrderStatus}
                      paymentMethod={order.paymentMethod}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}
