import type { PredictionResult, ScanImage } from "@prisma/client";

export type PatientDetailPredictionPayload = {
  predictionLabel: string;
  confidence: number;
  rawScore: number | null;
  threshold: number | null;
  explanation: string | null;
  recommendation: string | null;
  modelVersion: string | null;
  createdAt: string;
  /** From stored raw JSON when present (e.g. oral model `prediction`: CANCER / NON-CANCER). */
  rawPrediction: string | null;
};

export type PatientDetailImagePayload = {
  id: string;
  originalBlobUrl: string;
  originalMimeType: string;
  uploadedAt: string;
  predictionStatus: ScanImage["predictionStatus"];
  normalizedWidth: number | null;
  normalizedHeight: number | null;
  predictions: PatientDetailPredictionPayload[];
};

function rawPredictionFromJson(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  return typeof o.prediction === "string" ? o.prediction : null;
}

export function serializeScanImageForClient(
  im: ScanImage & { predictions: PredictionResult[] },
): PatientDetailImagePayload {
  return {
    id: im.id,
    originalBlobUrl: im.originalBlobUrl,
    originalMimeType: im.originalMimeType,
    uploadedAt: im.uploadedAt.toISOString(),
    predictionStatus: im.predictionStatus,
    normalizedWidth: im.normalizedWidth,
    normalizedHeight: im.normalizedHeight,
    predictions: im.predictions.map((p) => ({
      predictionLabel: p.predictionLabel,
      confidence: p.confidence,
      rawScore: p.rawScore ?? null,
      threshold: p.threshold ?? null,
      explanation: p.explanation,
      recommendation: p.recommendation ?? null,
      modelVersion: p.modelVersion,
      createdAt: p.createdAt.toISOString(),
      rawPrediction: rawPredictionFromJson(p.rawResponseJson),
    })),
  };
}
