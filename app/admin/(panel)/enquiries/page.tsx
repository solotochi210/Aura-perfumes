import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/money";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function EnquiriesPage() {
  const enquiries = await db.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-brass">Support</p>
        <h1 className="font-serif text-4xl">Enquiries</h1>
      </header>
      {enquiries.length === 0 ? (
        <p className="border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
          Customer messages will appear here.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {enquiries.map((enquiry) => (
              <TableRow key={enquiry.id}>
                <TableCell>{enquiry.name}</TableCell>
                <TableCell>
                  <p>{enquiry.email}</p>
                  <p className="text-xs text-muted">{enquiry.phone}</p>
                </TableCell>
                <TableCell className="max-w-md whitespace-pre-wrap text-sm">{enquiry.message}</TableCell>
                <TableCell>{formatDateTime(enquiry.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
