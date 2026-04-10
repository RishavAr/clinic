import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCaseBodySchema, listCasesQuerySchema } from "@/lib/schemas/case-api";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { isAllowedBlobUrl } from "@/lib/blob-url";
import { validateDeclaredImageMimeType } from "@/lib/image";
import { writeAuditLog } from "@/lib/audit";
import { CaseStatus } from "@prisma/client";
import { listCasesData } from "@/lib/data/cases";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const sp = req.nextUrl.searchParams;
  const q = listCasesQuerySchema.safeParse({
    q: sp.get("q") ?? undefined,
    status: sp.get("status") || undefined,
  });
  if (!q.success) {
    return jsonError("Invalid query", 400);
  }

  const cases = await listCasesData({
    q: q.data.q,
    status: q.data.status,
  });

  return jsonOk({ cases });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = createCaseBodySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Invalid case payload", 400);
  }

  const { patientRef, notes, sourceType, blobUrl, originalMimeType } = parsed.data;

  if (!isAllowedBlobUrl(blobUrl)) {
    return jsonError("Invalid image storage URL", 400);
  }

  try {
    validateDeclaredImageMimeType(originalMimeType);
  } catch {
    return jsonError("Unsupported image type", 400);
  }

  const created = await prisma.case.create({
    data: {
      patientRef,
      notes: notes || null,
      sourceType,
      status: CaseStatus.UPLOADED,
      images: {
        create: {
          originalBlobUrl: blobUrl,
          originalMimeType,
        },
      },
    },
    include: { images: true },
  });

  await writeAuditLog({
    actorEmail: auth.session.email,
    action: "case.create",
    caseId: created.id,
    metadata: { patientRef },
  });

  return jsonOk({ case: created }, 201);
}
