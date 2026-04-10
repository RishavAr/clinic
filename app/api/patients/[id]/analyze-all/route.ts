import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { analyzeScanImage } from "@/lib/patients/analyze-scan-image";
import { getInferenceRuntimeMode } from "@/lib/inference/runtime-mode";
import { logInfo } from "@/lib/logger";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id: patientRecordId } = await ctx.params;

  const patient = await prisma.patient.findUnique({
    where: { id: patientRecordId },
    select: { id: true },
  });
  if (!patient) {
    return jsonError("Not found", 404);
  }

  const images = await prisma.scanImage.findMany({
    where: { patientId: patientRecordId },
    orderBy: { uploadedAt: "asc" },
    select: { id: true },
  });

  const provider = getInferenceRuntimeMode();
  logInfo("patient_analyze_all_start", {
    patientRecordId,
    imageCount: images.length,
    provider,
  });

  let completed = 0;
  let failed = 0;

  for (const im of images) {
    const r = await analyzeScanImage({
      scanImageId: im.id,
      actorEmail: auth.session.email,
    });
    logInfo("patient_analyze_all_per_image", {
      patientRecordId,
      scanImageId: im.id,
      ok: r.ok,
      status: r.ok ? 200 : r.status,
      error: r.ok ? undefined : r.message,
      provider,
    });
    if (r.ok) {
      completed += 1;
    } else {
      failed += 1;
    }
  }

  logInfo("patient_analyze_all_complete", {
    patientRecordId,
    total: images.length,
    completed,
    failed,
    provider,
  });

  return jsonOk({
    summary: {
      total: images.length,
      completed,
      failed,
      provider,
    },
  });
}
