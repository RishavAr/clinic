import type { PatientFinalScreeningLabel, ScanImage, ScanImagePredictionStatus, PredictionResult } from "@prisma/client";

/** Aggregated stats + product-level triage (3-class) on top of binary per-image scores. */
export type PatientScreeningStats = {
  totalImages: number;
  analyzedImages: number;
  failedImages: number;
  highestScore: number;
  countAbove065: number;
  countAbove035: number;
  /** 0.25 <= score < 0.35 */
  countMidBand: number;
  /** score < 0.25 (completed analyses only) */
  countLowBand: number;
  anyInsufficientQuality: boolean;
  hasPendingAnalysis: boolean;
};

export type PatientScreeningOutcome = {
  label: PatientFinalScreeningLabel | null;
  finalConfidence: number | null;
  summaryExplanation: string;
  stats: PatientScreeningStats;
};

function latestPred(preds: PredictionResult[]): PredictionResult | undefined {
  return preds[0];
}

function scoreFromPred(p: PredictionResult | undefined): number | null {
  if (!p) return null;
  if (p.rawScore != null && Number.isFinite(p.rawScore)) return p.rawScore;
  if (Number.isFinite(p.confidence)) return p.confidence;
  return null;
}

export function computePatientScreeningOutcome(
  images: Array<
    ScanImage & {
      predictions: PredictionResult[];
    }
  >,
): PatientScreeningOutcome {
  const totalImages = images.length;
  let failedImages = 0;
  let analyzedImages = 0;
  let anyInsufficientQuality = false;
  let hasPendingAnalysis = false;
  const scores: number[] = [];

  for (const im of images) {
    const st = im.predictionStatus as ScanImagePredictionStatus;
    if (st === "FAILED") {
      failedImages += 1;
      continue;
    }
    if (st === "UPLOADED" || st === "QUEUED" || st === "PROCESSING") {
      hasPendingAnalysis = true;
      continue;
    }
    if (st !== "COMPLETED") continue;

    const pred = latestPred(im.predictions);
    if (!pred) {
      hasPendingAnalysis = true;
      continue;
    }

    if (pred.predictionLabel === "insufficient_quality") {
      anyInsufficientQuality = true;
      analyzedImages += 1;
      continue;
    }

    const s = scoreFromPred(pred);
    if (s == null) {
      analyzedImages += 1;
      continue;
    }
    analyzedImages += 1;
    scores.push(s);
  }

  const highestScore = scores.length ? Math.max(...scores) : 0;
  const countAbove065 = scores.filter((s) => s >= 0.65).length;
  const countAbove035 = scores.filter((s) => s >= 0.35).length;
  const countMidBand = scores.filter((s) => s >= 0.25 && s < 0.35).length;
  const countLowBand = scores.filter((s) => s < 0.25).length;

  const stats: PatientScreeningStats = {
    totalImages,
    analyzedImages,
    failedImages,
    highestScore,
    countAbove065,
    countAbove035,
    countMidBand,
    countLowBand,
    anyInsufficientQuality,
    hasPendingAnalysis,
  };

  const anyAbove065 = scores.some((s) => s >= 0.65);
  const cancerRule = anyAbove065 || countAbove035 >= 2;

  const anyAbove025 = scores.some((s) => s >= 0.25);
  const anyFailed = failedImages > 0;

  if (totalImages === 0) {
    return {
      label: null,
      finalConfidence: null,
      summaryExplanation: "No images uploaded for this patient yet.",
      stats,
    };
  }

  if (analyzedImages === 0 && !anyFailed && !anyInsufficientQuality) {
    return {
      label: null,
      finalConfidence: null,
      summaryExplanation: hasPendingAnalysis
        ? "Screening is not complete — run analyze on uploaded images."
        : "No screening results yet — analyze at least one image.",
      stats,
    };
  }

  let label: PatientFinalScreeningLabel | null = null;
  let summaryExplanation = "";
  let finalConfidence: number | null = null;

  if (cancerRule) {
    label = "CANCER";
    finalConfidence = highestScore;
    const parts: string[] = [];
    if (anyAbove065) {
      parts.push("At least one image reached the high-suspicion score (≥0.65).");
    }
    if (countAbove035 >= 2) {
      parts.push(`${countAbove035} images met or exceeded the cancer-sensitive threshold (≥0.35).`);
    }
    summaryExplanation = parts.join(" ") + " Triage result: elevated screening signal — clinical correlation required.";
  } else if (anyAbove025 || anyFailed || anyInsufficientQuality) {
    label = "REFER";
    finalConfidence = highestScore;
    const parts: string[] = [];
    if (anyAbove025 && !cancerRule) {
      parts.push("One or more images scored at or above 0.25 but did not meet automatic high-suspicion rules.");
    }
    if (anyFailed) {
      parts.push(`${failedImages} image(s) could not be analyzed.`);
    }
    if (anyInsufficientQuality) {
      parts.push("At least one image was flagged as insufficient quality for automated screening.");
    }
    summaryExplanation =
      (parts.length ? parts.join(" ") + " " : "") +
      "Refer for review — this tool provides screening support only and does not confirm a diagnosis.";
  } else if (analyzedImages >= 1 && scores.length >= 1 && scores.every((s) => s < 0.25)) {
    label = "NON_CANCER";
    finalConfidence = 1 - highestScore;
    summaryExplanation = `All ${scores.length} analyzed image${scores.length === 1 ? "" : "s"} remained below the low-risk threshold (<0.25). Screening support only — not a diagnosis.`;
  } else {
    label = "REFER";
    finalConfidence = highestScore;
    summaryExplanation =
      "Unable to classify as low risk with current results. Refer for review — screening support only, not a diagnosis.";
  }

  if (hasPendingAnalysis && label) {
    summaryExplanation += " Some images are not analyzed yet.";
  }

  return { label, finalConfidence, summaryExplanation, stats };
}
