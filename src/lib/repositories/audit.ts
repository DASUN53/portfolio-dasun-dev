import { db } from "@/lib/db";

export async function recordAuditLog(params: {
  adminId?: string;
  action: string;
  entity: string;
  entityId?: string;
}) {
  return db.auditLog.create({
    data: {
      adminId: params.adminId ?? null,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId ?? null,
    },
  });
}
