import { notFound } from "next/navigation";
import Link from "next/link";
import { getPatientDetailData } from "@/lib/data/patients";
import { PatientDetailClient } from "@/components/patients/patient-detail-client";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { getInferenceUiHint } from "@/lib/inference/inference-ui-hint";
import { serializeScanImageForClient } from "@/lib/patients/serialize-scan-image";
import { parseScreeningStatsJson } from "@/lib/patients/patient-screening-ui";

type PageProps = { params: Promise<{ id: string }> };

export default async function PatientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const row = await getPatientDetailData(id);
  if (!row) notFound();

  const images = row.scanImages.map(serializeScanImageForClient);
  const inferenceHint = getInferenceUiHint();
  const initialScreening = {
    finalScreeningLabel: row.finalScreeningLabel,
    finalConfidence: row.finalConfidence,
    summaryExplanation: row.summaryExplanation,
    stats: parseScreeningStatsJson(row.screeningStatsJson),
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            <Link href="/dashboard" className="font-medium text-cyan-700 underline-offset-4 hover:underline dark:text-cyan-400">
              Patients
            </Link>
            <span className="mx-2 text-border">/</span>
            <span className="font-mono text-xs">{row.patientId}</span>
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-foreground">
            {row.displayName || row.patientId}
          </h1>
          <p className="mt-1 font-mono text-sm text-muted-foreground">ID: {row.patientId}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {row._count.scanImages} image{row._count.scanImages === 1 ? "" : "s"} · Updated{" "}
            {new Date(row.updatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/patients/new" className={cn(buttonVariants(), "shrink-0")}>
            Add another patient
          </Link>
        </div>
      </div>

      {row.notes ? (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-4 text-sm text-muted-foreground">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground/80">Notes</p>
          <p className="mt-2 whitespace-pre-wrap">{row.notes}</p>
        </div>
      ) : null}

      <PatientDetailClient
        patientRecordId={row.id}
        clinicPatientId={row.patientId}
        images={images}
        inferenceMode={inferenceHint.mode}
        inferenceEndpointLabel={inferenceHint.endpointLabel}
        initialScreening={initialScreening}
      />
    </div>
  );
}
