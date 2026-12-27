import type { Prisma } from "@prisma/client";

type AuditClient = Prisma.TransactionClient;

export async function writeAdminAudit(
  tx: AuditClient,
  input: {
    adminId: string;
    action: string;
    entity: string;
    entityId?: string;
    details?: Prisma.InputJsonValue;
  },
) {
  return tx.adminAuditLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      details: input.details,
    },
  });
}
