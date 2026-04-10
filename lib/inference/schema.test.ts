import { describe, it, expect } from "vitest";
import { inferenceResponseSchema, parseInferenceResponseJson } from "@/lib/inference/schema";

describe("inferenceResponseSchema", () => {
  it("parses valid payload", () => {
    const raw = {
      predictionLabel: "normal",
      confidence: 0.5,
      explanation: "ok",
      modelVersion: "v1",
      qualityScore: 0.9,
      findings: ["a"],
    };
    expect(parseInferenceResponseJson(raw)).toMatchObject({ predictionLabel: "normal" });
  });

  it("rejects bad label", () => {
    expect(() =>
      inferenceResponseSchema.parse({
        predictionLabel: "bad",
        confidence: 0.5,
        explanation: "x",
        modelVersion: "v1",
      }),
    ).toThrow();
  });

  it("rejects confidence out of range", () => {
    expect(() =>
      inferenceResponseSchema.parse({
        predictionLabel: "normal",
        confidence: 2,
        explanation: "x",
        modelVersion: "v1",
      }),
    ).toThrow();
  });
});
