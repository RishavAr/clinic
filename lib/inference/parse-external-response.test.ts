import { describe, it, expect } from "vitest";
import { parseExternalInferenceJson } from "@/lib/inference/parse-external-response";

describe("parseExternalInferenceJson", () => {
  it("maps oral FastAPI shape to InferenceResponse", () => {
    const raw = {
      prediction: "CANCER",
      confidence: 0.82,
      rawScore: 0.82,
      threshold: 0.35,
      modelVersion: "efficientnet-b4-oral-notebook-v1",
      recommendation: "URGENT: Immediate biopsy",
      risk_level: "HIGH",
    };
    const out = parseExternalInferenceJson(raw);
    expect(out).toMatchObject({
      predictionLabel: "refer",
      confidence: 0.82,
      rawScore: 0.82,
      threshold: 0.35,
      explanation: "URGENT: Immediate biopsy",
      modelVersion: "efficientnet-b4-oral-notebook-v1",
      recommendation: "URGENT: Immediate biopsy",
      prediction: "CANCER",
      risk_level: "HIGH",
    });
  });

  it("maps NON-CANCER to normal", () => {
    const out = parseExternalInferenceJson({
      prediction: "NON-CANCER",
      confidence: 0.12,
      modelVersion: "v1",
      recommendation: "Normal: Continue regular dental check-ups",
    });
    expect(out.predictionLabel).toBe("normal");
    expect(out.explanation).toBe("Normal: Continue regular dental check-ups");
  });

  it("falls back to standard schema when shape differs", () => {
    const out = parseExternalInferenceJson({
      predictionLabel: "suspicious",
      confidence: 0.5,
      explanation: "x",
      modelVersion: "v1",
    });
    expect(out.predictionLabel).toBe("suspicious");
  });
});
