import type { PatientScreeningStats } from "@/lib/patients/compute-patient-screening";

export type PatientScreeningSummaryState = {
  finalScreeningLabel: string | null;
  finalConfidence: number | null;
  summaryExplanation: string | null;
  stats: PatientScreeningStats | null;
};

export function parseScreeningStatsJson(raw: unknown): PatientScreeningStats | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.totalImages !== "number") return null;
  return raw as PatientScreeningStats;
}

/** Product copy — not a clinical diagnosis label. */
export function formatPatientTriageHeadline(label: string | null): string {
  switch (label) {
    case "CANCER":
      return "Elevated screening signal";
    case "REFER":
      return "Refer for review";
    case "NON_CANCER":
      return "Low screening signal on aggregate";
    default:
      return "Triage pending";
  }
}
