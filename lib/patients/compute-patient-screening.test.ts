import { describe, it, expect } from "vitest";
import { computePatientScreeningOutcome } from "@/lib/patients/compute-patient-screening";
import type { ScanImage, PredictionResult } from "@prisma/client";

function img(
  overrides: Partial<ScanImage> & { predictions?: PredictionResult[] },
): ScanImage & { predictions: PredictionResult[] } {
  const predictions = overrides.predictions ?? [];
  const base = {
    id: "im1",
    scanCaseId: "sc1",
    patientId: "p1",
    originalBlobUrl: "https://x.public.blob.vercel-storage.com/a",
    blobKey: null,
    originalMimeType: "image/jpeg",
    normalizedMimeType: "image/jpeg",
    normalizedWidth: null,
    normalizedHeight: null,
    uploadedAt: new Date(),
    predictionStatus: "COMPLETED" as const,
    ...overrides,
  };
  return { ...base, predictions };
}

function pred(p: Partial<PredictionResult> & Pick<PredictionResult, "predictionLabel" | "confidence">): PredictionResult {
  return {
    id: p.id ?? "pr1",
    scanImageId: p.scanImageId ?? "im1",
    predictionLabel: p.predictionLabel,
    confidence: p.confidence,
    rawScore: p.rawScore ?? null,
    threshold: p.threshold ?? null,
    explanation: p.explanation ?? null,
    recommendation: p.recommendation ?? null,
    modelVersion: p.modelVersion ?? "t",
    rawResponseJson: p.rawResponseJson ?? null,
    createdAt: p.createdAt ?? new Date(),
  };
}

describe("computePatientScreeningOutcome", () => {
  it("returns cancer when any score >= 0.65", () => {
    const out = computePatientScreeningOutcome([
      img({ predictions: [pred({ predictionLabel: "suspicious", confidence: 0.7, rawScore: 0.7 })] }),
    ]);
    expect(out.label).toBe("CANCER");
    expect(out.stats.countAbove065).toBe(1);
  });

  it("returns cancer when two images >= 0.35", () => {
    const out = computePatientScreeningOutcome([
      img({ id: "a", predictions: [pred({ predictionLabel: "suspicious", confidence: 0.4, rawScore: 0.4 })] }),
      img({ id: "b", predictions: [pred({ predictionLabel: "suspicious", confidence: 0.36, rawScore: 0.36 })] }),
    ]);
    expect(out.label).toBe("CANCER");
    expect(out.stats.countAbove035).toBe(2);
  });

  it("returns non_cancer when all valid scores < 0.25", () => {
    const out = computePatientScreeningOutcome([
      img({ id: "a", predictions: [pred({ predictionLabel: "normal", confidence: 0.1, rawScore: 0.1 })] }),
      img({ id: "b", predictions: [pred({ predictionLabel: "normal", confidence: 0.2, rawScore: 0.2 })] }),
    ]);
    expect(out.label).toBe("NON_CANCER");
  });

  it("returns refer when mid band (>=0.25) but not cancer rules", () => {
    const out = computePatientScreeningOutcome([
      img({ predictions: [pred({ predictionLabel: "refer", confidence: 0.28, rawScore: 0.28 })] }),
    ]);
    expect(out.label).toBe("REFER");
  });

  it("returns refer when any image failed", () => {
    const out = computePatientScreeningOutcome([
      img({ predictionStatus: "FAILED", predictions: [] }),
      img({
        id: "b",
        predictions: [pred({ predictionLabel: "normal", confidence: 0.1, rawScore: 0.1 })],
      }),
    ]);
    expect(out.label).toBe("REFER");
    expect(out.stats.failedImages).toBe(1);
  });

  it("uses confidence when rawScore is null", () => {
    const base = pred({ predictionLabel: "suspicious", confidence: 0.72 });
    const withNullRaw: PredictionResult = { ...base, rawScore: null };
    const out = computePatientScreeningOutcome([img({ predictions: [withNullRaw] })]);
    expect(out.stats.highestScore).toBe(0.72);
    expect(out.label).toBe("CANCER");
  });
});
