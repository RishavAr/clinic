"use client";

import { useState } from "react";
import type { CaseStatus } from "@prisma/client";
import { CaseImagePreview } from "@/components/cases/case-image-preview";
import { CaseAnalyzeActions } from "@/components/case-analyze-actions";
import { Separator } from "@/components/ui/separator";

export function CaseInferencePanel({
  caseId,
  status,
  hasImage,
  imageUrl,
  patientRef,
}: {
  caseId: string;
  status: CaseStatus;
  hasImage: boolean;
  imageUrl: string | null;
  patientRef: string;
}) {
  const [clientBusy, setClientBusy] = useState(false);
  const scanning = status === "PROCESSING" || clientBusy;

  return (
    <div className="space-y-4">
      {imageUrl ? (
        <CaseImagePreview imageUrl={imageUrl} patientRef={patientRef} scanning={scanning} />
      ) : (
        <p className="text-sm text-muted-foreground">No image on file.</p>
      )}
      <Separator />
      <div>
        <h3 className="mb-2 text-sm font-medium">Run inference</h3>
        <CaseAnalyzeActions
          caseId={caseId}
          status={status}
          hasImage={hasImage}
          onBusyChange={setClientBusy}
        />
      </div>
    </div>
  );
}
