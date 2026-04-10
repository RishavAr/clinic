import { notFound } from "next/navigation";
import { getCaseDetailData } from "@/lib/data/cases";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { CaseInferencePanel } from "@/components/cases/case-inference-panel";
import { CaseResultPanel } from "@/components/cases/case-result-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
type PageProps = { params: Promise<{ id: string }> };

export default async function CaseDetailPage({ params }: PageProps) {
  const { id } = await params;
  const row = await getCaseDetailData(id);
  if (!row) notFound();

  const image = row.images[0];
  const result = row.results[0];

  const resultPayload = result
    ? {
        predictionLabel: result.predictionLabel,
        confidence: result.confidence,
        explanation: result.explanation,
        modelVersion: result.modelVersion,
        createdAt: result.createdAt.toISOString(),
        rawResponseJson: result.rawResponseJson,
      }
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            <Link href="/dashboard" className="font-medium text-cyan-700 underline-offset-4 hover:underline dark:text-cyan-400">
              Cases
            </Link>
            <span className="mx-2 text-border">/</span>
            <span className="font-mono text-xs text-muted-foreground">{row.id}</span>
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-foreground">
            Case {row.patientRef}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <CaseStatusBadge status={row.status} />
            <span className="text-sm text-muted-foreground">
              Created {new Date(row.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
        <Link href="/cases/new" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
          New scan
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden border-border/80 shadow-lg transition-shadow hover:shadow-xl">
          <CardHeader className="border-b border-border/60 bg-muted/20">
            <CardTitle className="font-heading">Image</CardTitle>
            <CardDescription>Stored in Vercel Blob (original upload).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <CaseInferencePanel
              caseId={row.id}
              status={row.status}
              hasImage={!!image}
              imageUrl={image?.originalBlobUrl ?? null}
              patientRef={row.patientRef}
            />
            {image ? (
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-4 text-sm">
                <dt className="text-muted-foreground">Original type</dt>
                <dd>{image.originalMimeType}</dd>
                <dt className="text-muted-foreground">Normalized size</dt>
                <dd>
                  {image.normalizedWidth && image.normalizedHeight
                    ? `${image.normalizedWidth}×${image.normalizedHeight}`
                    : "— (run analyze)"}
                </dd>
              </dl>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-md">
          <CardHeader>
            <CardTitle className="font-heading">Case details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-xl bg-muted/30 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Patient reference</p>
              <p className="mt-1 font-medium text-foreground">{row.patientRef}</p>
            </div>
            <div className="rounded-xl bg-muted/30 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Source</p>
              <p className="mt-1 font-medium text-foreground">{row.sourceType.replace(/_/g, " ")}</p>
            </div>
            <div className="rounded-xl bg-muted/30 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Notes</p>
              <p className="mt-1 whitespace-pre-wrap font-medium text-foreground">{row.notes || "—"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80 shadow-lg">
        <CardHeader className="border-b border-border/60 bg-gradient-to-r from-cyan-500/5 to-transparent">
          <CardTitle className="font-heading">Model output</CardTitle>
          <CardDescription>Latest inference result for this case.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <CaseResultPanel result={resultPayload} />
        </CardContent>
      </Card>
    </div>
  );
}
