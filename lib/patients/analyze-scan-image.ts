import { ScanImagePredictionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isAllowedBlobUrl } from "@/lib/blob-url";
import {
  fetchImageBuffer,
  normalizeImageForInference,
  ImageValidationError,
  ImageProcessingError,
} from "@/lib/image";
import { createInferenceProviderFromEnv } from "@/lib/inference/factory";
import { getInferenceRuntimeMode } from "@/lib/inference/runtime-mode";
import { getServerEnv } from "@/lib/env";
import { recomputePatientScreening } from "@/lib/patients/recompute-patient-screening";
import { writeAuditLog } from "@/lib/audit";
import { logError, logInfo } from "@/lib/logger";

export async function analyzeScanImage(params: {
  scanImageId: string;
  actorEmail: string;
}): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const { scanImageId, actorEmail } = params;

  const image = await prisma.scanImage.findUnique({
    where: { id: scanImageId },
    include: { patient: true },
  });

  if (!image) {
    return { ok: false, status: 404, message: "Image not found" };
  }

  const patientRecordId = image.patientId;

  try {
    const providerMode = getInferenceRuntimeMode();

    if (!isAllowedBlobUrl(image.originalBlobUrl)) {
      logError("patient_image_analyze_invalid_blob_url", {
        scanImageId,
        patientRecordId,
        provider: providerMode,
      });
      return { ok: false, status: 400, message: "Invalid stored image URL" };
    }

    logInfo("patient_image_analyze_start", {
      scanImageId,
      patientRecordId,
      provider: providerMode,
    });

    await prisma.scanImage.update({
      where: { id: scanImageId },
      data: { predictionStatus: ScanImagePredictionStatus.PROCESSING },
    });

    try {
      const { buffer, contentType } = await fetchImageBuffer(image.originalBlobUrl);
      if (contentType && !["image/png", "image/jpeg"].includes(contentType)) {
        throw new ImageValidationError("Downloaded file is not a supported image type");
      }

      const normalized = await normalizeImageForInference(buffer, {
        declaredMimeType: image.originalMimeType as "image/png" | "image/jpeg",
      });

      await prisma.scanImage.update({
        where: { id: scanImageId },
        data: {
          normalizedWidth: normalized.width,
          normalizedHeight: normalized.height,
          normalizedMimeType: normalized.normalizedMimeType,
        },
      });

      const provider = createInferenceProviderFromEnv();
      if (providerMode === "external") {
        const rawUrl = getServerEnv().INFERENCE_API_URL?.trim() ?? "";
        let inferenceHost = "unknown";
        try {
          inferenceHost = new URL(rawUrl).host;
        } catch {
          /* ignore */
        }
        logInfo("patient_image_inference_provider_invoke", {
          scanImageId,
          patientRecordId,
          inferenceHost,
          normalizedBytes: normalized.buffer.length,
          provider: "external_http",
        });
      } else {
        logInfo("patient_image_inference_provider_invoke", {
          scanImageId,
          patientRecordId,
          provider: "mock",
          normalizedBytes: normalized.buffer.length,
        });
      }

      const inference = await provider.analyze({
        imageBuffer: normalized.buffer,
        mimeType: normalized.normalizedMimeType,
        caseId: scanImageId,
      });

      await prisma.predictionResult.create({
        data: {
          scanImageId,
          predictionLabel: inference.predictionLabel,
          confidence: inference.confidence,
          rawScore: inference.rawScore ?? undefined,
          threshold: inference.threshold ?? undefined,
          explanation: inference.explanation ?? undefined,
          recommendation: inference.recommendation ?? undefined,
          modelVersion: inference.modelVersion,
          rawResponseJson: inference as object,
        },
      });

      await prisma.scanImage.update({
        where: { id: scanImageId },
        data: { predictionStatus: ScanImagePredictionStatus.COMPLETED },
      });

      await writeAuditLog({
        actorEmail,
        action: "patient.image.analyze.success",
        metadata: { scanImageId, patientRecordId, predictionLabel: inference.predictionLabel },
      });

      logInfo("patient_image_analyze_success", {
        scanImageId,
        patientRecordId,
        provider: providerMode,
        predictionLabel: inference.predictionLabel,
        confidence: inference.confidence,
        rawScore: inference.rawScore,
        modelVersion: inference.modelVersion,
        inferenceBackend:
          providerMode === "external" ? "INFERENCE_API_URL (oral model service)" : "MockInferenceProvider",
      });

      return { ok: true };
    } catch (e) {
      logError("patient_image_analyze_failed", {
        scanImageId,
        patientRecordId,
        provider: getInferenceRuntimeMode(),
        name: e instanceof Error ? e.name : "unknown",
        message: e instanceof Error ? e.message : "error",
        externalInference:
          getInferenceRuntimeMode() === "external"
            ? "Check Next.js logs for inference_external_* and model_service /predict logs."
            : undefined,
      });

      await prisma.scanImage.update({
        where: { id: scanImageId },
        data: { predictionStatus: ScanImagePredictionStatus.FAILED },
      });

      await writeAuditLog({
        actorEmail,
        action: "patient.image.analyze.failed",
        metadata: {
          scanImageId,
          message: e instanceof Error ? e.message : "unknown",
        },
      });

      if (e instanceof ImageValidationError || e instanceof ImageProcessingError) {
        return { ok: false, status: 400, message: e.message };
      }
      const fallback = "Analysis failed. Please try again.";
      return {
        ok: false,
        status: 502,
        message: e instanceof Error && e.message ? `${fallback} (${e.message})` : fallback,
      };
    }
  } finally {
    try {
      await recomputePatientScreening(patientRecordId);
    } catch (err) {
      logError("patient_screening_recompute_failed", {
        patientRecordId,
        message: err instanceof Error ? err.message : "unknown",
      });
    }
  }
}
