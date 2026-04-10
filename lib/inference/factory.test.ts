import { describe, it, expect, afterEach } from "vitest";
import { selectInferenceProvider } from "@/lib/inference/factory";
import { MockInferenceProvider } from "@/lib/inference/mock-provider";
import { ExternalHttpInferenceProvider } from "@/lib/inference/external-http-provider";
import { resetEnvCacheForTests } from "@/lib/env";

describe("selectInferenceProvider", () => {
  afterEach(() => {
    resetEnvCacheForTests();
  });

  it("uses mock when url missing", () => {
    const p = selectInferenceProvider(undefined, undefined);
    expect(p).toBeInstanceOf(MockInferenceProvider);
  });

  it("uses external when url set", () => {
    const p = selectInferenceProvider("https://api.example.com/infer", "secret");
    expect(p).toBeInstanceOf(ExternalHttpInferenceProvider);
  });

  it("trims url and key", () => {
    const p = selectInferenceProvider("  https://api.example.com/x  ", "  k  ");
    expect(p).toBeInstanceOf(ExternalHttpInferenceProvider);
  });
});
