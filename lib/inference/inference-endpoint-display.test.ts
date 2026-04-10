import { describe, it, expect } from "vitest";
import { formatInferenceEndpointDisplay } from "@/lib/inference/inference-endpoint-display";

describe("formatInferenceEndpointDisplay", () => {
  it("returns origin + pathname without query", () => {
    expect(formatInferenceEndpointDisplay("http://127.0.0.1:8000/predict?x=1")).toBe("http://127.0.0.1:8000/predict");
  });

  it("returns null for empty", () => {
    expect(formatInferenceEndpointDisplay(undefined)).toBeNull();
    expect(formatInferenceEndpointDisplay("")).toBeNull();
  });
});
