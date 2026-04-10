import { NextRequest } from "next/server";
import { CaseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { isAllowedBlobUrl } from "@/lib/blob-url";
import { fetchImageBuffer, normalizeImageForInference, ImageValidationError, ImageProcessingError } from "@/lib/image";
import { createInferenceProviderFromEnv } from "@/lib/inference/factory";
import { writeAuditLog } from "@/lib/audit";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id: caseId } = await ctx.params;

  const row = await prisma.case.findUnique({
    where: { id: caseId },
    include: { images: { orderBy: { uploadedAt: "desc" }, take: 1 } },
  });

  if (!row) {
    return jsonError("Not found", 404);
  }

  const image = row.images[0];
  if (!image) {
    return jsonError("Case has no image", 400);
  }

  if (!isAllowedBlobUrl(image.originalBlobUrl)) {
    return jsonError("Invalid stored image URL", 400);
  }

  await prisma.case.update({
    where: { id: caseId },
    data: { status: CaseStatus.PROCESSING },
  });

  try {
    const { buffer, contentType } = await fetchImageBuffer(image.originalBlobUrl);
    if (contentType && !["image/png", "image/jpeg"].includes(contentType)) {
      throw new ImageValidationError("Downloaded file is not a supported image type");
    }

    const normalized = await normalizeImageForInference(buffer, {
      declaredMimeType: image.originalMimeType as "image/png" | "image/jpeg",
    });

    await prisma.caseImage.update({
      where: { id: image.id },
      data: {
        normalizedWidth: normalized.width,
        normalizedHeight: normalized.height,
        normalizedMimeType: normalized.normalizedMimeType,
      },
    });

    const provider = createInferenceProviderFromEnv();
    const inference = await provider.analyze({
      imageBuffer: normalized.buffer,
      mimeType: normalized.normalizedMimeType,
      caseId,
    });

    const result = await prisma.inferenceResult.create({
      data: {
        caseId,
        predictionLabel: inference.predictionLabel,
        confidence: inference.confidence,
        explanation: inference.explanation,
        rawResponseJson: inference as object,
        modelVersion: inference.modelVersion,
      },
    });

    await prisma.case.update({
      where: { id: caseId },
      data: { status: CaseStatus.COMPLETED },
    });

    await writeAuditLog({
      actorEmail: auth.session.email,
      action: "case.analyze.success",
      caseId,
      metadata: { predictionLabel: inference.predictionLabel },
    });

    return jsonOk({ result });
  } catch (e) {
    logError("analyze_failed", {
      caseId,
      name: e instanceof Error ? e.name : "unknown",
      message: e instanceof Error ? e.message : "error",
    });

    await prisma.case.update({
      where: { id: caseId },
      data: { status: CaseStatus.FAILED },
    });

    await writeAuditLog({
      actorEmail: auth.session.email,
      action: "case.analyze.failed",
      caseId,
      metadata: {
        message: e instanceof Error ? e.message : "unknown",
      },
    });

    if (e instanceof ImageValidationError || e instanceof ImageProcessingError) {
      return jsonError(e.message, 400);
    }

    return jsonError("Analysis failed. Please try again.", 502);
  }
}
