import type { InferenceResponse } from "@/lib/inference/schema";

export interface InferenceProvider {
  analyze(input: {
    imageBuffer: Buffer;
    mimeType: string;
    caseId: string;
  }): Promise<InferenceResponse>;
}
