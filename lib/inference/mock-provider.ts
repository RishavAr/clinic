import type { InferenceProvider } from "@/lib/inference/types";
import type { InferenceResponse } from "@/lib/inference/schema";
import { logInfo } from "@/lib/logger";

export class MockInferenceProvider implements InferenceProvider {
  async analyze(input: {
    imageBuffer: Buffer;
    mimeType: string;
    caseId: string;
  }): Promise<InferenceResponse> {
    logInfo("inference_mock_analyze", {
      caseId: input.caseId,
      imageBytes: input.imageBuffer.length,
      mimeType: input.mimeType,
    });
    await new Promise((r) => setTimeout(r, 400));
    const size = input.imageBuffer.length;
    const label =
      size % 4 === 0 ? "normal" : size % 4 === 1 ? "suspicious" : size % 4 === 2 ? "refer" : "insufficient_quality";
    const rawScore =
      label === "normal"
        ? 0.12
        : label === "suspicious"
          ? 0.42
          : label === "refer"
            ? 0.28
            : 0.08;
    const threshold = 0.35;
    return {
      predictionLabel: label,
      confidence: rawScore,
      rawScore,
      threshold,
      explanation:
        "Mock provider: deterministic demo output based on image size. Replace INFERENCE_API_URL for live inference.",
      modelVersion: "mock-1.0.0",
      qualityScore: 0.91,
      findings: ["Mock finding A", "Mock finding B"],
    };
  }
}
