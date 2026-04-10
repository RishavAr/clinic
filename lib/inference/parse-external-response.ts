import { z } from "zod";
import {
  inferenceResponseSchema,
  parseInferenceResponseJson,
  type InferenceResponse,
} from "@/lib/inference/schema";

/**
 * FastAPI oral model returns a superset; normalize to InferenceResponse for DB + UI.
 */
const oralServiceSchema = z
  .object({
    predictionLabel: z.string().optional(),
    prediction: z.string().optional(),
    confidence: z.number(),
    rawScore: z.number().optional(),
    threshold: z.number().optional(),
    modelVersion: z.string(),
    recommendation: z.string().optional(),
    explanation: z.string().optional(),
    risk_level: z.string().optional(),
    qualityScore: z.number().optional(),
    findings: z.array(z.string()).optional(),
  })
  .passthrough();

function mapPredictionLabel(
  label: string | undefined,
  prediction: string | undefined,
): InferenceResponse["predictionLabel"] {
  const allowed = ["normal", "suspicious", "refer", "insufficient_quality"] as const;
  if (label && (allowed as readonly string[]).includes(label)) {
    return label as InferenceResponse["predictionLabel"];
  }
  if (prediction === "CANCER") return "refer";
  if (prediction === "NON-CANCER") return "normal";
  return "normal";
}

export function parseExternalInferenceJson(data: unknown): InferenceResponse {
  const oral = oralServiceSchema.safeParse(data);
  if (oral.success) {
    const o = oral.data;
    const explanation = o.explanation ?? o.recommendation ?? "";
    const base = {
      predictionLabel: mapPredictionLabel(o.predictionLabel, o.prediction),
      confidence: o.confidence,
      explanation,
      modelVersion: o.modelVersion,
      qualityScore: o.qualityScore,
      findings: o.findings,
      rawScore: o.rawScore ?? o.confidence,
      threshold: o.threshold,
      recommendation: o.recommendation,
      prediction: o.prediction,
      risk_level: o.risk_level,
    };
    return inferenceResponseSchema.parse(base);
  }
  return parseInferenceResponseJson(data);
}
