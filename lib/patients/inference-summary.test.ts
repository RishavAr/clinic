import { describe, it, expect } from "vitest";
import { ScanImagePredictionStatus } from "@prisma/client";
import { summarizePatientImages } from "@/lib/patients/inference-summary";
import type { PatientDetailImagePayload } from "@/lib/patients/serialize-scan-image";

function im(
  status: ScanImagePredictionStatus,
  pred?: { label: string; raw?: string | null },
): PatientDetailImagePayload {
  return {
    id: "x",
    originalBlobUrl: "https://a.public.blob.vercel-storage.com/p/x.jpg",
    originalMimeType: "image/jpeg",
    uploadedAt: new Date().toISOString(),
    predictionStatus: status,
    normalizedWidth: null,
    normalizedHeight: null,
    predictions: pred
      ? [
          {
            predictionLabel: pred.label,
            confidence: 0.5,
            rawScore: null,
            threshold: null,
            explanation: "e",
            recommendation: null,
            modelVersion: "v1",
            createdAt: new Date().toISOString(),
            rawPrediction: pred.raw ?? null,
          },
        ]
      : [],
  };
}

describe("summarizePatientImages", () => {
  it("counts status and triage labels", () => {
    const s = summarizePatientImages([
      im(ScanImagePredictionStatus.COMPLETED, { label: "refer", raw: "CANCER" }),
      im(ScanImagePredictionStatus.COMPLETED, { label: "suspicious" }),
      im(ScanImagePredictionStatus.FAILED),
      im(ScanImagePredictionStatus.UPLOADED),
    ]);
    expect(s.total).toBe(4);
    expect(s.completed).toBe(2);
    expect(s.failed).toBe(1);
    expect(s.processingOrPending).toBe(1);
    expect(s.referCount).toBe(1);
    expect(s.suspiciousCount).toBe(1);
    expect(s.cancerModelCount).toBe(1);
  });
});
