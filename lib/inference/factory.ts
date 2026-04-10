import { MockInferenceProvider } from "@/lib/inference/mock-provider";
import { ExternalHttpInferenceProvider } from "@/lib/inference/external-http-provider";
import type { InferenceProvider } from "@/lib/inference/types";
import { getServerEnv } from "@/lib/env";

export function createInferenceProviderFromEnv(): InferenceProvider {
  const env = getServerEnv();
  const url = env.INFERENCE_API_URL?.trim();
  if (url) {
    return new ExternalHttpInferenceProvider(url, env.INFERENCE_API_KEY?.trim() || undefined);
  }
  return new MockInferenceProvider();
}

export function selectInferenceProvider(
  inferenceApiUrl: string | undefined,
  inferenceApiKey: string | undefined,
): InferenceProvider {
  const url = inferenceApiUrl?.trim();
  if (url) {
    return new ExternalHttpInferenceProvider(url, inferenceApiKey?.trim() || undefined);
  }
  return new MockInferenceProvider();
}
