import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/env", () => ({
  getServerEnv: vi.fn(),
  resetEnvCacheForTests: vi.fn(),
}));

import { getServerEnv } from "@/lib/env";
import { getInferenceRuntimeMode } from "@/lib/inference/runtime-mode";

describe("getInferenceRuntimeMode", () => {
  beforeEach(() => {
    vi.mocked(getServerEnv).mockReset();
  });

  it("is mock when INFERENCE_API_URL unset", () => {
    vi.mocked(getServerEnv).mockReturnValue({ INFERENCE_API_URL: undefined } as ReturnType<typeof getServerEnv>);
    expect(getInferenceRuntimeMode()).toBe("mock");
  });

  it("is mock when INFERENCE_API_URL whitespace", () => {
    vi.mocked(getServerEnv).mockReturnValue({ INFERENCE_API_URL: "  " } as ReturnType<typeof getServerEnv>);
    expect(getInferenceRuntimeMode()).toBe("mock");
  });

  it("is external when URL set", () => {
    vi.mocked(getServerEnv).mockReturnValue({
      INFERENCE_API_URL: "http://127.0.0.1:8000/predict",
    } as ReturnType<typeof getServerEnv>);
    expect(getInferenceRuntimeMode()).toBe("external");
  });
});
