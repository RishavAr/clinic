import { prisma } from "@/lib/prisma";

export async function writeAuditLog(input: {
  actorEmail: string;
  action: string;
  caseId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      actorEmail: input.actorEmail,
      action: input.action,
      caseId: input.caseId ?? null,
      metadataJson: input.metadata ? (input.metadata as object) : undefined,
    },
  });
}
