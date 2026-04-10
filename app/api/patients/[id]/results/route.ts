import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { serializeScanImageForClient } from "@/lib/patients/serialize-scan-image";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id: patientRecordId } = await ctx.params;

  const patient = await prisma.patient.findUnique({
    where: { id: patientRecordId },
    select: {
      id: true,
      finalScreeningLabel: true,
      finalConfidence: true,
      summaryExplanation: true,
      screeningStatsJson: true,
    },
  });
  if (!patient) {
    return jsonError("Not found", 404);
  }

  const images = await prisma.scanImage.findMany({
    where: { patientId: patientRecordId },
    orderBy: { uploadedAt: "desc" },
    include: {
      predictions: { orderBy: { createdAt: "desc" } },
    },
  });

  return jsonOk({
    images: images.map(serializeScanImageForClient),
    screening: {
      finalScreeningLabel: patient.finalScreeningLabel,
      finalConfidence: patient.finalConfidence,
      summaryExplanation: patient.summaryExplanation,
      screeningStatsJson: patient.screeningStatsJson,
    },
  });
}
