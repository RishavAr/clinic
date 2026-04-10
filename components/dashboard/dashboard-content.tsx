"use client";

import Link from "next/link";
import { CaseStatus } from "@prisma/client";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { motion } from "framer-motion";
import { FileSearch } from "lucide-react";

export type CaseListRow = {
  id: string;
  patientRef: string;
  status: CaseStatus;
  createdAt: string;
  updatedAt: string;
  images: { id: string }[];
  results: { predictionLabel: string }[];
};

type Props = {
  cases: CaseListRow[];
  initialQ: string;
  initialStatus: string;
};

const MotionTr = motion("tr");

export function DashboardContent({ cases, initialQ, initialStatus }: Props) {
  return (
    <div className="space-y-8">
      <motion.div
        className="glass-panel flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-end sm:justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">Cases</h1>
          <p className="mt-1 text-sm text-muted-foreground">Recent oral screening cases for your clinic.</p>
        </div>
        <Link href="/cases/new" className={cn(buttonVariants(), "shrink-0")}>
          New scan
        </Link>
      </motion.div>

      <motion.form
        className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
        method="get"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
      >
        <Input
          name="q"
          placeholder="Search patient reference…"
          defaultValue={initialQ}
          className="max-w-md border-border/80 bg-background/80"
        />
        <select
          name="status"
          defaultValue={initialStatus}
          className="flex h-9 w-full rounded-lg border border-border/80 bg-background/80 px-3 py-1 text-sm shadow-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 sm:w-[200px]"
        >
          <option value="all">All statuses</option>
          {Object.values(CaseStatus).map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary" className="shrink-0">
          Apply
        </Button>
      </motion.form>

      <motion.div
        className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <Table>
          <TableHeader>
            <TableRow className="border-border/80 hover:bg-transparent">
              <TableHead className="font-semibold">Patient ref</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Created</TableHead>
              <TableHead className="font-semibold">Latest result</TableHead>
              <TableHead className="text-right font-semibold">Open</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/80 text-muted-foreground">
                      <FileSearch className="size-7 opacity-70" aria-hidden />
                    </div>
                    <p className="font-medium text-foreground">No cases match your filters</p>
                    <p className="max-w-sm text-sm">Try clearing search or create a new scan from the button above.</p>
                    <Link href="/cases/new" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}>
                      New scan
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              cases.map((c, i) => (
                <MotionTr
                  key={c.id}
                  className="border-b border-border/60 transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.3 }}
                >
                  <TableCell className="font-medium">{c.patientRef}</TableCell>
                  <TableCell>
                    <CaseStatusBadge status={c.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(c.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm">{c.results[0]?.predictionLabel ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/cases/${c.id}`}
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-cyan-700 hover:text-cyan-800 dark:text-cyan-400")}
                    >
                      View
                    </Link>
                  </TableCell>
                </MotionTr>
              ))
            )}
          </TableBody>
        </Table>
      </motion.div>
    </div>
  );
}
