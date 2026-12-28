import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/money";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function AuditPage() {
  const entries = await db.adminAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { admin: { select: { email: true } } },
  });

  return (
    <div>
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Security</p>
        <h1 className="font-serif text-4xl">Admin activity</h1>
        <p className="mt-2 text-sm text-muted">The latest 100 recorded administrative changes.</p>
      </header>
      {entries.length === 0 ? (
        <p className="border border-line px-6 py-16 text-center text-sm text-muted rounded-2xl bg-paper shadow-soft">
          Admin activity will appear here.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Admin</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{formatDateTime(entry.createdAt)}</TableCell>
                <TableCell>{entry.admin.email}</TableCell>
                <TableCell className="text-xs uppercase tracking-wide">{entry.action}</TableCell>
                <TableCell>{entry.entityId ? `${entry.entity} · ${entry.entityId}` : entry.entity}</TableCell>
                <TableCell className="max-w-xs truncate text-xs text-muted">
                  {entry.details ? JSON.stringify(entry.details) : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
