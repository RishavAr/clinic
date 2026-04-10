"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { CaseStatus } from "@prisma/client";

export function CaseAnalyzeActions({
  caseId,
  status,
  hasImage,
  onBusyChange,
}: {
  caseId: string;
  status: CaseStatus;
  hasImage: boolean;
  onBusyChange?: (busy: boolean) => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onBusyChange?.(loading);
  }, [loading, onBusyChange]);

  async function analyze() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/analyze`, { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Analysis failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  const busy = status === "PROCESSING";
  const canRun = hasImage && status !== "PROCESSING" && !loading;

  return (
    <div className="space-y-3">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="button" onClick={analyze} disabled={!canRun || busy}>
        {busy || loading ? "Analyzing…" : "Analyze"}
      </Button>
      {status === "FAILED" ? (
        <p className="text-sm text-muted-foreground">Last run failed. Fix the image or try again.</p>
      ) : null}
    </div>
  );
}
