import { EnquiryActions } from "@/components/admin/enquiry-actions";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/money";

export type EnquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  confirmedAt: Date | null;
  createdAt: Date;
};

export function EnquiryTable({ enquiries }: { enquiries: EnquiryRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Message</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Actions</TableHead>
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
            <TableCell>
              <Badge tone={enquiry.confirmedAt ? "success" : "warning"}>
                {enquiry.confirmedAt ? "Confirmed" : "New"}
              </Badge>
            </TableCell>
            <TableCell>{formatDateTime(enquiry.createdAt)}</TableCell>
            <TableCell>
              <EnquiryActions id={enquiry.id} confirmed={Boolean(enquiry.confirmedAt)} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
