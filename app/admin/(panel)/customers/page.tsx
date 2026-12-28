import Link from "next/link";
import { CustomerTools } from "@/components/admin/customer-tools";
import { listCustomers } from "@/lib/analytics";
import { db } from "@/lib/db";
import { formatDate, formatNaira } from "@/lib/money";
import { getPublicSettings } from "@/lib/settings";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PAGE_SIZE = 40;

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const requestedPage = Number(rawPage ?? "1");
  const [customers, settings, cards, campaigns] = await Promise.all([
    listCustomers(),
    getPublicSettings(),
    db.giftCard.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
    db.campaign.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const pageCount = Math.ceil(customers.length / PAGE_SIZE);
  const page = Math.min(
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    Math.max(pageCount, 1),
  );
  const visibleCustomers = customers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">People</p>
        <h1 className="font-serif text-4xl">Customers</h1>
        <p className="mt-2 text-sm text-muted">
          Contact details stay on every order. Points accrue when an order is paid.
        </p>
      </header>
      <CustomerTools
        cards={cards.map((card) => ({ code: card.code, balance: card.balance, initial: card.initial }))}
        campaigns={campaigns.map((campaign) => ({
          id: campaign.id,
          channel: campaign.channel,
          segment: campaign.segment,
          subject: campaign.subject,
          recipientCount: campaign.recipientCount,
          createdAt: campaign.createdAt.toISOString(),
        }))}
      />
      {customers.length === 0 ? (
        <p className="border border-line px-6 py-16 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
          Customers appear after the first order.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Spent</TableHead>
              <TableHead>Points</TableHead>
              <TableHead>Last order</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleCustomers.map((customer) => {
              const whatsapp = whatsappHref(
                customer.phone,
                `Hello ${customer.name}, this is ${settings.businessName}.`,
              );
              const call = telHref(customer.phone);
              return (
                <TableRow key={customer.phone}>
                  <TableCell>
                    <p>{customer.name}</p>
                    <p className="text-xs text-muted">{customer.phone}</p>
                    <p className="text-xs text-muted">{customer.email}</p>
                  </TableCell>
                  <TableCell>{customer.orderCount}</TableCell>
                  <TableCell>{formatNaira(customer.totalSpent)}</TableCell>
                  <TableCell>{customer.points}</TableCell>
                  <TableCell>{formatDate(customer.lastOrderAt)}</TableCell>
                  <TableCell className="space-x-3 text-right text-xs uppercase tracking-[0.14em]">
                    {whatsapp ? (
                      <a href={whatsapp} target="_blank" rel="noreferrer">
                        WhatsApp
                      </a>
                    ) : null}
                    {call ? <a href={call}>Call</a> : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
      {pageCount > 1 ? (
        <nav aria-label="Customer pages" className="mt-8 flex items-center justify-center gap-5 text-sm">
          {page > 1 ? (
            <Link href={`/admin/customers?page=${page - 1}`} className="inline-flex min-h-11 items-center underline">
              Previous
            </Link>
          ) : (
            <span className="text-muted">Previous</span>
          )}
          <span className="text-muted">
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link href={`/admin/customers?page=${page + 1}`} className="inline-flex min-h-11 items-center underline">
              Next
            </Link>
          ) : (
            <span className="text-muted">Next</span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
