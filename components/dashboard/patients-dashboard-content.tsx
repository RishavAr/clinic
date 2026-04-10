"use client";

import Link from "next/link";
import type { ScanImagePredictionStatus } from "@prisma/client";
import { InferenceModeNotice } from "@/components/inference/inference-mode-notice";
import type { InferenceRuntimeMode } from "@/lib/inference/runtime-mode";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { motion } from "framer-motion";
import { FileSearch, FolderOpen } from "lucide-react";
import { formatPatientTriageHeadline, parseScreeningStatsJson } from "@/lib/patients/patient-screening-ui";

export type PatientListRow = {
  id: string;
  patientId: string;
  displayName: string | null;
  createdAt: string;
  updatedAt: string;
  finalScreeningLabel: string | null;
  finalConfidence: number | null;
  summaryExplanation: string | null;
  screeningStatsJson: unknown;
  _count: { scanImages: number };
  scanImages: Array<{
    uploadedAt: string;
    predictionStatus: ScanImagePredictionStatus;
    predictions: Array<{ predictionLabel: string; confidence: number; explanation: string | null }>;
  }>;
};

type Props = {
  patients: PatientListRow[];
  initialQ: string;
  initialPredictionStatus: string;
  initialFinalScreeningLabel: string;
  initialSort: "recent" | "oldest";
  initialCreatedAfter: string;
  initialCreatedBefore: string;
  inferenceMode: InferenceRuntimeMode;
  inferenceEndpointLabel: string | null;
};

const MotionTr = motion("tr");

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All prediction states" },
  { value: "UPLOADED", label: "Uploaded" },
  { value: "QUEUED", label: "Queued" },
  { value: "PROCESSING", label: "Processing" },
  { value: "COMPLETED", label: "Completed" },
  { value: "FAILED", label: "Failed" },
];

const FINAL_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All triage results" },
  { value: "CANCER", label: "Elevated screening signal" },
  { value: "REFER", label: "Refer for review" },
  { value: "NON_CANCER", label: "Low aggregate signal" },
];

export function PatientsDashboardContent({
  patients,
  initialQ,
  initialPredictionStatus,
  initialFinalScreeningLabel,
  initialSort,
  initialCreatedAfter,
  initialCreatedBefore,
  inferenceMode,
  inferenceEndpointLabel,
}: Props) {
  return (
    <div className="space-y-8">
      <InferenceModeNotice mode={inferenceMode} endpointLabel={inferenceEndpointLabel} />

      <motion.div
        className="glass-panel flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-end sm:justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">Patients</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Logical workspaces — grouped images and patient-level triage from per-image screening scores.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/patients/new" className={cn(buttonVariants(), "shrink-0")}>
            New patient
          </Link>
          <Link href="/dashboard/legacy-cases" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
            Legacy cases
          </Link>
        </div>
      </motion.div>

      <motion.form
        className="glass-panel flex flex-col gap-3 rounded-2xl p-4 xl:grid xl:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto] xl:items-end"
        method="get"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
      >
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Search patient ID / display name</label>
          <Input
            name="q"
            placeholder="Search…"
            defaultValue={initialQ}
            className="border-border/80 bg-background/80"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Patient triage</label>
          <select
            name="finalScreeningLabel"
            defaultValue={initialFinalScreeningLabel}
            className="flex h-9 w-full rounded-lg border border-border/80 bg-background/80 px-3 py-1 text-sm shadow-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {FINAL_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Image prediction status</label>
          <select
            name="predictionStatus"
            defaultValue={initialPredictionStatus}
            className="flex h-9 w-full rounded-lg border border-border/80 bg-background/80 px-3 py-1 text-sm shadow-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Sort</label>
          <select
            name="sort"
            defaultValue={initialSort}
            className="flex h-9 w-full rounded-lg border border-border/80 bg-background/80 px-3 py-1 text-sm shadow-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <option value="recent">Most recently updated</option>
            <option value="oldest">Oldest updated first</option>
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:col-span-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Created on or after</label>
            <Input
              name="createdAfter"
              type="date"
              defaultValue={initialCreatedAfter}
              className="border-border/80 bg-background/80"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Created on or before</label>
            <Input
              name="createdBefore"
              type="date"
              defaultValue={initialCreatedBefore}
              className="border-border/80 bg-background/80"
            />
          </div>
        </div>
        <Button type="submit" variant="secondary" className="shrink-0">
          Apply
        </Button>
      </motion.form>

      <motion.div
        className="overflow-x-auto overflow-hidden rounded-2xl border border-border/80 bg-card shadow-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <Table>
          <TableHeader>
            <TableRow className="border-border/80 hover:bg-transparent">
              <TableHead className="font-semibold">Patient</TableHead>
              <TableHead className="font-semibold">Images</TableHead>
              <TableHead className="font-semibold">Analyzed</TableHead>
              <TableHead className="font-semibold">Latest upload</TableHead>
              <TableHead className="font-semibold">Patient triage</TableHead>
              <TableHead className="font-semibold">Triage confidence</TableHead>
              <TableHead className="text-right font-semibold">Open</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/80 text-muted-foreground">
                      <FileSearch className="size-7 opacity-70" aria-hidden />
                    </div>
                    <p className="font-medium text-foreground">No patients match your filters</p>
                    <p className="max-w-sm text-sm">Create a patient workspace to start grouping uploads.</p>
                    <Link href="/patients/new" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}>
                      New patient
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              patients.map((p, i) => {
                const latestIm = p.scanImages[0];
                const stats = parseScreeningStatsJson(p.screeningStatsJson);
                const analyzed = stats?.analyzedImages ?? "—";
                return (
                  <MotionTr
                    key={p.id}
                    className="border-b border-border/60 transition-colors hover:bg-muted/40"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.3 }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FolderOpen className="size-4 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden />
                        <div>
                          <p className="font-mono text-sm font-medium">{p.patientId}</p>
                          {p.displayName ? (
                            <p className="text-xs text-muted-foreground">{p.displayName}</p>
                          ) : null}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{p._count.scanImages}</TableCell>
                    <TableCell>{analyzed}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {latestIm ? new Date(latestIm.uploadedAt).toLocaleString() : "—"}
                    </TableCell>
                    <TableCell className="max-w-[200px] text-sm">
                      <span className="font-medium text-foreground">
                        {formatPatientTriageHeadline(p.finalScreeningLabel)}
                      </span>
                      {p.summaryExplanation ? (
                        <p
                          className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground"
                          title={p.summaryExplanation}
                        >
                          {p.summaryExplanation}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {p.finalConfidence != null ? p.finalConfidence.toFixed(3) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/patients/${p.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
                        Open
                      </Link>
                    </TableCell>
                  </MotionTr>
                );
              })
            )}
          </TableBody>
        </Table>
      </motion.div>
    </div>
  );
}
