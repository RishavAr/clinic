import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ExternalHttpInferenceProvider } from "@/lib/inference/external-http-provider";

describe("ExternalHttpInferenceProvider", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("POSTs multipart and parses JSON response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          predictionLabel: "normal",
          confidence: 0.12,
          rawScore: 0.12,
          threshold: 0.35,
          explanation: "ok",
          modelVersion: "efficientnet-test",
          prediction: "NON-CANCER",
        }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const p = new ExternalHttpInferenceProvider("http://127.0.0.1:8000/predict");
    const out = await p.analyze({
      imageBuffer: Buffer.from([1, 2, 3, 4]),
      mimeType: "image/jpeg",
      caseId: "scan-1",
    });

    expect(out.modelVersion).toBe("efficientnet-test");
    expect(out.confidence).toBe(0.12);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(call[0]).toBe("http://127.0.0.1:8000/predict");
    expect(call[1].method).toBe("POST");
    expect(call[1].body).toBeInstanceOf(FormData);
  });
});
