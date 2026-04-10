import type { ScanImagePredictionStatus } from "@prisma/client";
import type { PatientDetailImagePayload } from "@/lib/patients/serialize-scan-image";

export type PatientWorkspaceInferenceSummary = {
  total: number;
  completed: number;
  failed: number;
  processingOrPending: number;
  /** Dashboard label `refer` (includes oral model cancer triage). */
  referCount: number;
  suspiciousCount: number;
  /** Count where raw model output was CANCER (when stored). */
  cancerModelCount: number;
};

export function summarizePatientImages(images: PatientDetailImagePayload[]): PatientWorkspaceInferenceSummary {
  let completed = 0;
  let failed = 0;
  let processingOrPending = 0;
  let referCount = 0;
  let suspiciousCount = 0;
  let cancerModelCount = 0;

  for (const im of images) {
    const st = im.predictionStatus as ScanImagePredictionStatus;
    if (st === "COMPLETED") completed += 1;
    else if (st === "FAILED") failed += 1;
    else processingOrPending += 1;

    const latest = im.predictions[0];
    if (latest) {
      const lbl = latest.predictionLabel.toLowerCase();
      if (lbl === "refer") referCount += 1;
      if (lbl === "suspicious") suspiciousCount += 1;
      if (latest.rawPrediction === "CANCER") cancerModelCount += 1;
    }
  }

  return {
    total: images.length,
    completed,
    failed,
    processingOrPending,
    referCount,
    suspiciousCount,
    cancerModelCount,
  };
}
