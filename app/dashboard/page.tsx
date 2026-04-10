import { PatientFinalScreeningLabel, ScanImagePredictionStatus } from "@prisma/client";
import { getInferenceUiHint } from "@/lib/inference/inference-ui-hint";
import { listPatientsData } from "@/lib/data/patients";
import {
  PatientsDashboardContent,
  type PatientListRow,
} from "@/components/dashboard/patients-dashboard-content";

type SearchParams = {
  q?: string;
  predictionStatus?: string;
  finalScreeningLabel?: string;
  sort?: string;
  createdAfter?: string;
  createdBefore?: string;
};

function parseDateStart(s?: string): Date | undefined {
  if (!s?.trim()) return undefined;
  const d = new Date(s.trim());
  if (Number.isNaN(d.getTime())) return undefined;
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseDateEnd(s?: string): Date | undefined {
  if (!s?.trim()) return undefined;
  const d = new Date(s.trim());
  if (Number.isNaN(d.getTime())) return undefined;
  d.setHours(23, 59, 59, 999);
  return d;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const statusRaw = sp.predictionStatus;
  const predictionStatus =
    statusRaw &&
    statusRaw !== "all" &&
    Object.values(ScanImagePredictionStatus).includes(statusRaw as ScanImagePredictionStatus)
      ? (statusRaw as ScanImagePredictionStatus)
      : undefined;

  const finalRaw = sp.finalScreeningLabel;
  const finalScreeningLabel =
    finalRaw &&
    finalRaw !== "all" &&
    Object.values(PatientFinalScreeningLabel).includes(finalRaw as PatientFinalScreeningLabel)
      ? (finalRaw as PatientFinalScreeningLabel)
      : undefined;

  const sort = sp.sort === "oldest" ? "oldest" : "recent";

  const createdAfter = parseDateStart(sp.createdAfter);
  const createdBefore = parseDateEnd(sp.createdBefore);

  const patients = await listPatientsData({
    q,
    predictionStatus,
    finalScreeningLabel,
    sort,
    createdAfter,
    createdBefore,
  });

  const serialized = JSON.parse(JSON.stringify(patients)) as PatientListRow[];
  const inferenceHint = getInferenceUiHint();

  return (
    <PatientsDashboardContent
      patients={serialized}
      inferenceMode={inferenceHint.mode}
      inferenceEndpointLabel={inferenceHint.endpointLabel}
      initialQ={q}
      initialPredictionStatus={
        statusRaw &&
        statusRaw !== "all" &&
        Object.values(ScanImagePredictionStatus).includes(statusRaw as ScanImagePredictionStatus)
          ? statusRaw
          : "all"
      }
      initialFinalScreeningLabel={
        finalRaw &&
        finalRaw !== "all" &&
        Object.values(PatientFinalScreeningLabel).includes(finalRaw as PatientFinalScreeningLabel)
          ? finalRaw
          : "all"
      }
      initialSort={sort}
      initialCreatedAfter={sp.createdAfter ?? ""}
      initialCreatedBefore={sp.createdBefore ?? ""}
    />
  );
}
