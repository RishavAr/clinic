import { getServerEnv } from "@/lib/env";
import type { InferenceRuntimeMode } from "@/lib/inference/runtime-mode";
import { formatInferenceEndpointDisplay } from "@/lib/inference/inference-endpoint-display";

export type InferenceUiHint = {
  mode: InferenceRuntimeMode;
  endpointLabel: string | null;
};

/** Server-only: derive banner copy for dashboard / patient pages. */
export function getInferenceUiHint(): InferenceUiHint {
  const url = getServerEnv().INFERENCE_API_URL?.trim();
  if (!url) {
    return { mode: "mock", endpointLabel: null };
  }
  return {
    mode: "external",
    endpointLabel: formatInferenceEndpointDisplay(url),
  };
}
