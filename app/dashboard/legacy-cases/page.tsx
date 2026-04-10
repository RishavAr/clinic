import Link from "next/link";
import { CaseStatus } from "@prisma/client";
import { listCasesData } from "@/lib/data/cases";
import {
  DashboardContent,
  type CaseListRow,
} from "@/components/dashboard/dashboard-content";

type SearchParams = { q?: string; status?: string };

export default async function LegacyCasesDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const statusRaw = sp.status;
  const status =
    statusRaw &&
    statusRaw !== "all" &&
    Object.values(CaseStatus).includes(statusRaw as CaseStatus)
      ? (statusRaw as CaseStatus)
      : undefined;

  const cases = await listCasesData({ q, status });
  const serialized = JSON.parse(JSON.stringify(cases)) as CaseListRow[];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Legacy <span className="font-medium text-foreground">Case</span> records (original single-image flow). New work
        should use{" "}
        <Link href="/dashboard" className="text-cyan-700 underline underline-offset-4 dark:text-cyan-400">
          Patients
        </Link>
        .
      </p>
      <DashboardContent
        cases={serialized}
        initialQ={q}
        initialStatus={
          statusRaw &&
          statusRaw !== "all" &&
          Object.values(CaseStatus).includes(statusRaw as CaseStatus)
            ? statusRaw
            : "all"
        }
      />
    </div>
  );
}
