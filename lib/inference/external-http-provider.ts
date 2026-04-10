import type { InferenceProvider } from "@/lib/inference/types";
import { parseExternalInferenceJson } from "@/lib/inference/parse-external-response";
import { INFERENCE_TIMEOUT_MS } from "@/lib/constants";
import { logError, logInfo } from "@/lib/logger";

export class ExternalHttpInferenceProvider implements InferenceProvider {
  constructor(
    private readonly apiUrl: string,
    private readonly apiKey?: string,
  ) {}

  async analyze(input: {
    imageBuffer: Buffer;
    mimeType: string;
    caseId: string;
  }): Promise<ReturnType<typeof parseExternalInferenceJson>> {
    const form = new FormData();
    form.append(
      "image",
      new Blob([new Uint8Array(input.imageBuffer)], { type: input.mimeType }),
      "normalized.jpg",
    );
    form.append("caseId", input.caseId);

    const headers: HeadersInit = {};
    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), INFERENCE_TIMEOUT_MS);

    let host = "unknown";
    try {
      host = new URL(this.apiUrl).hostname;
    } catch {
      /* ignore */
    }

    const t0 = Date.now();
    logInfo("inference_external_http_start", {
      caseId: input.caseId,
      inferenceHost: host,
      imageBytes: input.imageBuffer.length,
      mimeType: input.mimeType,
    });

    try {
      const res = await fetch(this.apiUrl, {
        method: "POST",
        body: form,
        headers,
        signal: controller.signal,
      });

      const text = await res.text();
      const ms = Date.now() - t0;
      let json: unknown;
      try {
        json = JSON.parse(text) as unknown;
      } catch {
        logError("inference_external_non_json", {
          caseId: input.caseId,
          inferenceHost: host,
          status: res.status,
          ms,
          bodyPreview: text.slice(0, 240),
        });
        throw new Error("Inference service returned non-JSON response");
      }

      if (!res.ok) {
        logError("inference_external_http_error_status", {
          caseId: input.caseId,
          inferenceHost: host,
          status: res.status,
          ms,
          bodyPreview: typeof text === "string" ? text.slice(0, 240) : "",
        });
        throw new Error(`Inference service error (${res.status})`);
      }

      let parsed: ReturnType<typeof parseExternalInferenceJson>;
      try {
        parsed = parseExternalInferenceJson(json);
      } catch (parseErr) {
        logError("inference_external_response_parse_failed", {
          caseId: input.caseId,
          inferenceHost: host,
          ms,
          message: parseErr instanceof Error ? parseErr.message : "parse error",
        });
        throw parseErr;
      }
      logInfo("inference_external_http_success", {
        caseId: input.caseId,
        inferenceHost: host,
        status: res.status,
        ms,
        predictionLabel: parsed.predictionLabel,
        rawScore: parsed.rawScore ?? parsed.confidence,
        modelVersion: parsed.modelVersion,
      });
      return parsed;
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        logError("inference_external_timeout", {
          caseId: input.caseId,
          inferenceHost: host,
          timeoutMs: INFERENCE_TIMEOUT_MS,
        });
        throw new Error("Inference request timed out");
      }
      if (e instanceof TypeError || (e instanceof Error && e.name === "TypeError")) {
        logError("inference_external_fetch_failed", {
          caseId: input.caseId,
          inferenceHost: host,
          message: e instanceof Error ? e.message : "unknown",
        });
      }
      throw e;
    } finally {
      clearTimeout(t);
    }
  }
}
