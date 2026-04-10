import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { registerPatientImageBodySchema } from "@/lib/schemas/patient-api";
import { isAllowedBlobUrl } from "@/lib/blob-url";
import { validateDeclaredImageMimeType } from "@/lib/image";
import { blobUrlMatchesPatientPrefix, extractBlobKeyFromUrl } from "@/lib/patients/blob-path";
import { writeAuditLog } from "@/lib/audit";
import { logError, logInfo } from "@/lib/logger";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id: patientRecordId } = await ctx.params;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = registerPatientImageBodySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Invalid image payload", 400);
  }

  const { blobUrl, blobKey: bodyKey, originalMimeType } = parsed.data;

  if (!isAllowedBlobUrl(blobUrl)) {
    logError("patient_image_register_invalid_blob_host", { patientRecordId, actorEmail: auth.session.email });
    return jsonError("Invalid image storage URL", 400);
  }

  try {
    validateDeclaredImageMimeType(originalMimeType);
  } catch {
    return jsonError("Unsupported image type", 400);
  }

  const patient = await prisma.patient.findUnique({
    where: { id: patientRecordId },
    include: {
      scanCases: { orderBy: { createdAt: "asc" }, take: 1 },
    },
  });

  if (!patient) {
    return jsonError("Not found", 404);
  }

  if (!blobUrlMatchesPatientPrefix(blobUrl, patient.patientId)) {
    return jsonError("Blob path does not match this patient prefix", 400);
  }

  const scanCase = patient.scanCases[0];
  if (!scanCase) {
    return jsonError("Patient has no scan workspace", 500);
  }

  const blobKey = bodyKey ?? extractBlobKeyFromUrl(blobUrl);

  let image;
  try {
    image = await prisma.scanImage.create({
      data: {
        scanCaseId: scanCase.id,
        patientId: patientRecordId,
        originalBlobUrl: blobUrl,
        blobKey: blobKey ?? undefined,
        originalMimeType,
      },
    });
  } catch (e) {
    logError("patient_image_register_db_failed", {
      patientRecordId,
      message: e instanceof Error ? e.message : "unknown",
    });
    return jsonError("Could not save image record to the database.", 500);
  }

  await prisma.patient.update({
    where: { id: patientRecordId },
    data: { updatedAt: new Date() },
  });

  await writeAuditLog({
    actorEmail: auth.session.email,
    action: "patient.image.register",
    metadata: { scanImageId: image.id, patientRecordId },
  });

  logInfo("patient_image_register_ok", {
    scanImageId: image.id,
    patientRecordId,
    clinicPatientId: patient.patientId,
  });

  return jsonOk({ image }, 201);
}
