import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { slugifyPatientIdForStorage } from "@/lib/patients/blob-path";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Returns the Blob pathname prefix for this patient. Client uploads with
 * `upload(pathPrefix + suffix, file, { handleUploadUrl: "/api/blob/upload-token" })`.
 */
export async function POST(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const patient = await prisma.patient.findUnique({
    where: { id },
    select: { id: true, patientId: true },
  });
  if (!patient) {
    return jsonError("Not found", 404);
  }

  const slug = slugifyPatientIdForStorage(patient.patientId);
  const pathPrefix = `patients/${slug}/`;

  return jsonOk({
    pathPrefix,
    patientRecordId: patient.id,
    clinicPatientId: patient.patientId,
  });
}
