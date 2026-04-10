"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { ScanImagePredictionBadge } from "@/components/scan-image-prediction-badge";
import { InferenceModeNotice } from "@/components/inference/inference-mode-notice";
import type { InferenceRuntimeMode } from "@/lib/inference/runtime-mode";
import type { PatientDetailImagePayload } from "@/lib/patients/serialize-scan-image";
import {
  formatPatientTriageHeadline,
  parseScreeningStatsJson,
  type PatientScreeningSummaryState,
} from "@/lib/patients/patient-screening-ui";
import { summarizePatientImages } from "@/lib/patients/inference-summary";
import { Loader2, Play, Scan, Upload } from "lucide-react";
import { PatientImageUploadPanel } from "@/components/patients/patient-image-upload-panel";
import { takePendingUploadErrorsForPatient } from "@/components/patients/session-upload-errors";
import { formatUploadStepMessage } from "@/lib/patients/upload-step-labels";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { PendingUploadErrorItem } from "@/lib/patients/pending-upload-errors";

export type PatientDetailImage = PatientDetailImagePayload;

type ScreeningApiPayload = {
  finalScreeningLabel: string | null;
  finalConfidence: number | null;
  summaryExplanation: string | null;
  screeningStatsJson: unknown;
};

function mapScreeningPayload(p: ScreeningApiPayload | null | undefined): PatientScreeningSummaryState {
  if (!p) {
    return {
      finalScreeningLabel: null,
      finalConfidence: null,
      summaryExplanation: null,
      stats: null,
    };
  }
  return {
    finalScreeningLabel: p.finalScreeningLabel,
    finalConfidence: p.finalConfidence,
    summaryExplanation: p.summaryExplanation,
    stats: parseScreeningStatsJson(p.screeningStatsJson),
  };
}

export function PatientDetailClient({
  patientRecordId,
  clinicPatientId,
  images: initialImages,
  inferenceMode,
  inferenceEndpointLabel,
  initialScreening,
}: {
  patientRecordId: string;
  clinicPatientId: string;
  images: PatientDetailImage[];
  inferenceMode: InferenceRuntimeMode;
  inferenceEndpointLabel: string | null;
  initialScreening: PatientScreeningSummaryState;
}) {
  const router = useRouter();
  const [images, setImages] = useState(initialImages);
  const [screening, setScreening] = useState(initialScreening);
  const [busyAll, setBusyAll] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [redirectUploadErrors, setRedirectUploadErrors] = useState<PendingUploadErrorItem[]>([]);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analyzeAllNotice, setAnalyzeAllNotice] = useState<string | null>(null);

  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  useEffect(() => {
    setScreening(initialScreening);
  }, [initialScreening]);

  useEffect(() => {
    const items = takePendingUploadErrorsForPatient(patientRecordId);
    if (items.length) setRedirectUploadErrors(items);
  }, [patientRecordId]);

  const summary = useMemo(() => summarizePatientImages(images), [images]);
  const st = screening.stats;

  async function refreshFromServer() {
    const r2 = await fetch(`/api/patients/${patientRecordId}/results`);
    const j2 = (await r2.json()) as {
      ok?: boolean;
      data?: { images?: PatientDetailImage[]; screening?: ScreeningApiPayload };
      error?: string;
    };
    if (j2.ok && j2.data?.images) {
      setImages(j2.data.images);
    }
    if (j2.ok && j2.data?.screening) {
      setScreening(mapScreeningPayload(j2.data.screening));
    }
    router.refresh();
  }

  async function analyzeOne(id: string) {
    setBusyId(id);
    setAnalyzeError(null);
    setAnalyzeAllNotice(null);
    try {
      const res = await fetch(`/api/images/${id}/analyze`, { method: "POST" });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { image?: PatientDetailImage; screening?: ScreeningApiPayload | null };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data?.image) {
        const msg = json.error ?? "Analysis failed";
        console.error("[patient analyze one]", { scanImageId: id, status: res.status, error: msg });
        const hint =
          inferenceMode === "external"
            ? " Check the Next.js terminal for patient_image_analyze_failed and inference_external_* logs, and confirm model_service is running on your INFERENCE_API_URL."
            : "";
        setAnalyzeError(`${msg}${hint}`);
        return;
      }
      setImages((prev) => prev.map((im) => (im.id === id ? json.data!.image! : im)));
      if (json.data.screening) {
        setScreening(mapScreeningPayload(json.data.screening));
      }
      router.refresh();
    } catch (e) {
      console.error("[patient analyze one] network", { scanImageId: id, e });
      setAnalyzeError(
        inferenceMode === "external"
          ? "Network error calling the analysis API. If the oral model URL is unreachable from this machine, verify INFERENCE_API_URL and firewall settings."
          : "Network error during analysis.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function analyzeAll() {
    setBusyAll(true);
    setAnalyzeError(null);
    setAnalyzeAllNotice(null);
    try {
      const res = await fetch(`/api/patients/${patientRecordId}/analyze-all`, { method: "POST" });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { summary?: { total: number; completed: number; failed: number; provider?: string } };
        error?: string;
      };
      if (!res.ok || !json.ok) {
        const msg = json.error ?? "Batch analysis failed";
        console.error("[patient analyze all]", { patientRecordId, status: res.status, error: msg });
        const hint =
          inferenceMode === "external"
            ? " See Next.js logs: patient_analyze_all_per_image, inference_external_*, patient_image_analyze_failed."
            : "";
        setAnalyzeError(`${msg}${hint}`);
        return;
      }
      console.info("[patient analyze all] complete", json.data?.summary);
      const sum = json.data?.summary;
      if (sum && sum.failed > 0) {
        setAnalyzeAllNotice(
          `${sum.completed} of ${sum.total} image(s) analyzed successfully; ${sum.failed} failed. Open each card for status or check server logs (patient_analyze_all_per_image).`,
        );
      }
      const r2 = await fetch(`/api/patients/${patientRecordId}/results`);
      const j2 = (await r2.json()) as {
        ok?: boolean;
        data?: { images?: PatientDetailImage[]; screening?: ScreeningApiPayload };
        error?: string;
      };
      if (j2.ok && j2.data?.images) {
        setImages(j2.data.images);
      }
      if (j2.ok && j2.data?.screening) {
        setScreening(mapScreeningPayload(j2.data.screening));
      }
      router.refresh();
    } catch (e) {
      console.error("[patient analyze all] network", { patientRecordId, e });
      setAnalyzeError("Network error during batch analysis.");
    } finally {
      setBusyAll(false);
    }
  }

  return (
    <div className="space-y-8">
      <InferenceModeNotice mode={inferenceMode} endpointLabel={inferenceEndpointLabel} />

      {analyzeError ? (
        <Alert variant="destructive" className="relative pr-24" data-testid="patient-analyze-error">
          <AlertTitle>Analysis error</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">{analyzeError}</AlertDescription>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2 h-8 px-2"
            onClick={() => setAnalyzeError(null)}
          >
            Dismiss
          </Button>
        </Alert>
      ) : null}

      {analyzeAllNotice ? (
        <Alert
          className="relative border-amber-500/40 bg-amber-500/10 pr-10"
          data-testid="patient-analyze-all-partial"
        >
          <AlertTitle className="text-amber-950 dark:text-amber-100">Batch analysis finished with failures</AlertTitle>
          <AlertDescription className="text-amber-950/90 dark:text-amber-100/85">{analyzeAllNotice}</AlertDescription>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2 h-8 px-2 text-amber-950 dark:text-amber-100"
            onClick={() => setAnalyzeAllNotice(null)}
          >
            Dismiss
          </Button>
        </Alert>
      ) : null}

      {redirectUploadErrors.length > 0 ? (
        <Alert variant="destructive" className="relative pr-10">
          <AlertTitle>Some images did not upload</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 list-inside list-disc text-sm">
              {redirectUploadErrors.map((e, i) => (
                <li key={i}>{formatUploadStepMessage(e.step, e.fileName, e.message)}</li>
              ))}
            </ul>
          </AlertDescription>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2 h-8 px-2"
            onClick={() => setRedirectUploadErrors([])}
          >
            Dismiss
          </Button>
        </Alert>
      ) : null}

      {images.length === 0 ? (
        <Card
          data-testid="patient-empty-images"
          className="border-dashed border-cyan-500/30 bg-cyan-500/5"
        >
          <CardHeader>
            <CardDescription className="text-base font-medium text-foreground">
              This patient workspace exists, but no images have been uploaded yet.
            </CardDescription>
            <p className="text-sm text-muted-foreground">
              Use the upload section below to add PNG or JPEG images. You can also return here anytime to add more.
            </p>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="default"
              className="gap-2"
              onClick={() => document.getElementById(`patient-upload-${patientRecordId}`)?.click()}
            >
              <Upload className="size-4" aria-hidden />
              Upload images
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <PatientImageUploadPanel
        patientRecordId={patientRecordId}
        clinicPatientId={clinicPatientId}
        hasExistingImages={images.length > 0}
        onAfterUpload={refreshFromServer}
      />

      <Card
        data-testid="patient-final-triage"
        className="overflow-hidden border-border/80 bg-gradient-to-br from-amber-500/5 via-card to-cyan-500/5 shadow-md"
      >
        <CardHeader className="border-b border-border/60 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Patient-level triage result</p>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {formatPatientTriageHeadline(screening.finalScreeningLabel)}
          </h2>
          <CardDescription className="text-sm leading-relaxed">
            Aggregated from per-image screening scores (binary model + clinic rules). This tool provides screening support
            only and does not confirm a diagnosis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {screening.finalConfidence != null ? (
            <p className="text-sm text-muted-foreground">
              Triage confidence (product):{" "}
              <span className="font-mono font-medium text-foreground">{screening.finalConfidence.toFixed(3)}</span>
            </p>
          ) : null}
          {screening.summaryExplanation ? (
            <p className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm leading-relaxed text-foreground">
              {screening.summaryExplanation}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Run analyze on images to compute a patient-level triage summary.</p>
          )}
          {st ? (
            <dl className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">Total images</dt>
                <dd className="font-mono font-semibold">{st.totalImages}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">Analyzed</dt>
                <dd className="font-mono font-semibold">{st.analyzedImages}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">Failed</dt>
                <dd className="font-mono font-semibold text-red-600 dark:text-red-400">{st.failedImages}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">Highest score</dt>
                <dd className="font-mono font-semibold">{st.highestScore.toFixed(3)}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">≥0.65</dt>
                <dd className="font-mono font-semibold">{st.countAbove065}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">≥0.35</dt>
                <dd className="font-mono font-semibold">{st.countAbove035}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">0.25–0.35</dt>
                <dd className="font-mono font-semibold">{st.countMidBand}</dd>
              </div>
              <div className="rounded-lg bg-background/80 px-3 py-2">
                <dt className="text-muted-foreground">&lt;0.25</dt>
                <dd className="font-mono font-semibold">{st.countLowBand}</dd>
              </div>
            </dl>
          ) : null}
        </CardContent>
      </Card>

      <div className="rounded-2xl border border-border/80 bg-gradient-to-br from-cyan-500/5 via-card to-sky-500/5 p-5 shadow-sm">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Per-image screening status
        </h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-background/80 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Total images</dt>
            <dd className="font-heading text-2xl font-bold tabular-nums">{summary.total}</dd>
          </div>
          <div className="rounded-xl bg-background/80 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Completed</dt>
            <dd className="font-heading text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {summary.completed}
            </dd>
          </div>
          <div className="rounded-xl bg-background/80 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Failed</dt>
            <dd className="font-heading text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">
              {summary.failed}
            </dd>
          </div>
          <div className="rounded-xl bg-background/80 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Pending / in progress</dt>
            <dd className="font-heading text-2xl font-bold tabular-nums">{summary.processingOrPending}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-border/60 pt-4 text-sm">
          <span>
            <span className="text-muted-foreground">Refer / high triage: </span>
            <strong className="tabular-nums text-foreground">{summary.referCount}</strong>
          </span>
          <span>
            <span className="text-muted-foreground">Suspicious: </span>
            <strong className="tabular-nums text-foreground">{summary.suspiciousCount}</strong>
          </span>
          <span>
            <span className="text-muted-foreground">Model CANCER flag: </span>
            <strong className="tabular-nums text-foreground">{summary.cancerModelCount}</strong>
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold">Imaging workspace</h2>
          <p className="text-sm text-muted-foreground">
            Each image calls the same inference pipeline as legacy cases (normalize → provider → save{" "}
            <code className="rounded bg-muted px-1 font-mono text-[11px]">PredictionResult</code>
            ).
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          disabled={busyAll || images.length === 0}
          onClick={() => void analyzeAll()}
          className="gap-2"
        >
          {busyAll ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Scan className="size-4" aria-hidden />}
          Analyze all
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {images.length === 0 ? (
          <p className="text-sm text-muted-foreground md:col-span-2">
            No images in the grid yet — upload above to see previews here.
          </p>
        ) : (
          images.map((im) => {
            const latest = im.predictions[0];
            return (
              <Card key={im.id} className="overflow-hidden border-border/80 shadow-md">
                <CardHeader className="border-b border-border/60 bg-muted/20 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <ScanImagePredictionBadge status={im.predictionStatus} />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyId === im.id || busyAll}
                      onClick={() => void analyzeOne(im.id)}
                      className="gap-1.5"
                    >
                      {busyId === im.id ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      ) : (
                        <Play className="size-3.5" aria-hidden />
                      )}
                      Analyze
                    </Button>
                  </div>
                  <CardDescription className="pt-1 font-mono text-[11px]">
                    Uploaded {new Date(im.uploadedAt).toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={im.originalBlobUrl} alt="" className="h-full w-full object-contain" />
                  </div>
                  {latest ? (
                    <dl className="grid gap-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Screening label</dt>
                        <dd className="font-medium capitalize">{latest.predictionLabel}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Confidence</dt>
                        <dd className="font-mono">{latest.confidence.toFixed(3)}</dd>
                      </div>
                      {latest.rawScore != null ? (
                        <div className="flex justify-between gap-2">
                          <dt className="text-muted-foreground">Raw score</dt>
                          <dd className="font-mono">
                            {latest.rawScore.toFixed(3)}
                            {latest.threshold != null ? (
                              <span className="text-muted-foreground"> (threshold {latest.threshold.toFixed(2)})</span>
                            ) : null}
                          </dd>
                        </div>
                      ) : null}
                      {latest.rawPrediction ? (
                        <div className="flex justify-between gap-2 text-xs">
                          <dt className="text-muted-foreground">Model class</dt>
                          <dd className="font-mono font-medium">{latest.rawPrediction}</dd>
                        </div>
                      ) : null}
                      {latest.explanation || latest.recommendation ? (
                        <div className="space-y-2 rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                          {latest.explanation ? <p>{latest.explanation}</p> : null}
                          {latest.recommendation &&
                          latest.recommendation.trim() &&
                          latest.recommendation !== latest.explanation ? (
                            <p>
                              <span className="font-medium text-foreground">Recommendation: </span>
                              {latest.recommendation}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                      {im.predictions.length > 1 ? (
                        <p className="text-xs text-muted-foreground">
                          {im.predictions.length} prediction runs (latest shown)
                        </p>
                      ) : null}
                    </dl>
                  ) : (
                    <p className="text-sm text-muted-foreground">No screening result yet — run analyze.</p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
