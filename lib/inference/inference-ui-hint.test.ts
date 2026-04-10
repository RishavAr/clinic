import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/env", () => ({
  getServerEnv: vi.fn(),
}));

import { getServerEnv } from "@/lib/env";
import { getInferenceUiHint } from "@/lib/inference/inference-ui-hint";

describe("getInferenceUiHint", () => {
  beforeEach(() => {
    vi.mocked(getServerEnv).mockReset();
  });

  it("mock when no URL", () => {
    vi.mocked(getServerEnv).mockReturnValue({ INFERENCE_API_URL: undefined } as ReturnType<typeof getServerEnv>);
    expect(getInferenceUiHint()).toEqual({ mode: "mock", endpointLabel: null });
  });

  it("external with display label", () => {
    vi.mocked(getServerEnv).mockReturnValue({
      INFERENCE_API_URL: "http://127.0.0.1:8000/predict",
    } as ReturnType<typeof getServerEnv>);
    expect(getInferenceUiHint()).toEqual({
      mode: "external",
      endpointLabel: "http://127.0.0.1:8000/predict",
    });
  });
});
