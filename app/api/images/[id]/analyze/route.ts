import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { analyzeScanImage } from "@/lib/patients/analyze-scan-image";
import { serializeScanImageForClient } from "@/lib/patients/serialize-scan-image";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id: scanImageId } = await ctx.params;

  const out = await analyzeScanImage({
    scanImageId,
    actorEmail: auth.session.email,
  });

  if (!out.ok) {
    return jsonError(out.message, out.status);
  }

  const image = await prisma.scanImage.findUnique({
    where: { id: scanImageId },
    include: {
      predictions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!image) {
    return jsonError("Image not found after analyze", 500);
  }

  const patientRow = await prisma.patient.findUnique({
    where: { id: image.patientId },
    select: {
      finalScreeningLabel: true,
      finalConfidence: true,
      summaryExplanation: true,
      screeningStatsJson: true,
    },
  });

  return jsonOk({
    image: serializeScanImageForClient(image),
    screening: patientRow
      ? {
          finalScreeningLabel: patientRow.finalScreeningLabel,
          finalConfidence: patientRow.finalConfidence,
          summaryExplanation: patientRow.summaryExplanation,
          screeningStatsJson: patientRow.screeningStatsJson,
        }
      : null,
  });
}
