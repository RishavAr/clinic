import { z } from "zod";

export const predictionLabelSchema = z.enum([
  "normal",
  "suspicious",
  "refer",
  "insufficient_quality",
]);

export const inferenceResponseSchema = z
  .object({
    predictionLabel: predictionLabelSchema,
    confidence: z.number().min(0).max(1),
    explanation: z.string(),
    modelVersion: z.string().min(1),
    qualityScore: z.number().min(0).max(1).optional(),
    findings: z.array(z.string()).optional(),
    /** Oral model service (efficientnet) extras */
    rawScore: z.number().optional(),
    threshold: z.number().optional(),
    recommendation: z.string().optional(),
    prediction: z.string().optional(),
    risk_level: z.string().optional(),
  })
  .passthrough();

export type InferenceResponse = z.infer<typeof inferenceResponseSchema>;

export function parseInferenceResponseJson(data: unknown): InferenceResponse {
  return inferenceResponseSchema.parse(data);
}
