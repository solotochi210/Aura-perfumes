import { EnquiryTable } from "@/components/admin/enquiry-table";
import { listEnquiries } from "@/lib/enquiries";

export default async function EnquiriesPage() {
  const enquiries = await listEnquiries();

  return (
    <div>
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Support</p>
        <h1 className="font-serif text-4xl">Enquiries</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          Customer messages from the contact form appear here. Confirm a message after you have handled it, or delete it.
        </p>
      </header>
      {enquiries.length === 0 ? (
        <p className="border border-line px-6 py-16 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
          Customer messages will appear here.
        </p>
      ) : (
        <EnquiryTable enquiries={enquiries} />
      )}
    </div>
  );
}
