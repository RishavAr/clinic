import { getServerEnv } from "@/lib/env";

export type InferenceRuntimeMode = "mock" | "external";

export function getInferenceRuntimeMode(): InferenceRuntimeMode {
  const url = getServerEnv().INFERENCE_API_URL?.trim();
  return url ? "external" : "mock";
}

export function inferenceModeLabel(mode: InferenceRuntimeMode): string {
  return mode === "mock" ? "Mock inference provider (deterministic demo)" : "External HTTP inference API";
}
