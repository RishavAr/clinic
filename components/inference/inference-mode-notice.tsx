import type { InferenceRuntimeMode } from "@/lib/inference/runtime-mode";

export function InferenceModeNotice({
  mode,
  endpointLabel,
}: {
  mode: InferenceRuntimeMode;
  /** e.g. http://127.0.0.1:8000/predict — from server, no secrets */
  endpointLabel?: string | null;
}) {
  if (mode === "mock") {
    return (
      <div
        role="status"
        data-testid="inference-mode-banner"
        data-inference-mode="mock"
        className="rounded-xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 shadow-sm dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-50"
      >
        <p className="font-semibold text-amber-900 dark:text-amber-100">Inference mode: mock (not the trained oral model)</p>
        <p className="mt-1 leading-relaxed text-amber-900/90 dark:text-amber-100/85">
          Predictions are deterministic demos. To use your EfficientNet checkpoint via{" "}
          <code className="rounded bg-amber-500/20 px-1 py-0.5 font-mono text-xs">model_service</code>, set{" "}
          <code className="rounded bg-amber-500/20 px-1 py-0.5 font-mono text-xs">INFERENCE_API_URL</code> (e.g.{" "}
          <code className="font-mono text-xs">http://127.0.0.1:8000/predict</code>) and restart Next.js.
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      data-testid="inference-mode-banner"
      data-inference-mode="external"
      className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-950 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:text-emerald-50"
    >
      <p className="font-semibold text-emerald-900 dark:text-emerald-100">Inference mode: external oral model API</p>
      {endpointLabel ? (
        <p className="mt-1 font-mono text-xs text-emerald-900/95 dark:text-emerald-100/90">
          Endpoint: <span className="break-all">{endpointLabel}</span>
        </p>
      ) : null}
      <p className="mt-1 leading-relaxed text-emerald-900/90 dark:text-emerald-100/85">
        Each <strong>Analyze</strong> sends the normalized image to that URL (multipart <code className="font-mono text-xs">image</code>{" "}
        + <code className="font-mono text-xs">caseId</code>). Confirm in the Next.js terminal:{" "}
        <code className="rounded bg-emerald-500/15 px-1 font-mono text-[11px]">patient_image_inference_provider_invoke</code>,{" "}
        <code className="font-mono text-[11px]">inference_external_http_start</code>,{" "}
        <code className="font-mono text-[11px]">inference_external_http_success</code>, and{" "}
        <code className="font-mono text-[11px]">patient_image_analyze_success</code>. On failure, look for{" "}
        <code className="font-mono text-[11px]">inference_external_*</code> and{" "}
        <code className="font-mono text-[11px]">patient_image_analyze_failed</code>.
      </p>
    </div>
  );
}
