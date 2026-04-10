"use client";

import { upload } from "@vercel/blob/client";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { buildPatientImageBlobPath } from "@/lib/patients/blob-path";
import { mimeFromPatientUploadFile } from "@/lib/patients/upload-mime";
import type { PendingUploadErrorItem } from "@/lib/patients/pending-upload-errors";
import { enrichVercelBlobClientError } from "@/lib/patients/upload-step-labels";

export type PerFileUploadResult =
  | { ok: true }
  | { ok: false; step: string; message: string; fileName: string };

export async function uploadPatientImageFiles(params: {
  patientRecordId: string;
  clinicPatientId: string;
  files: File[];
  /** Overall progress 0–100 across all files */
  onOverallProgress?: (pct: number) => void;
}): Promise<{
  perFile: PerFileUploadResult[];
  successCount: number;
  failures: PendingUploadErrorItem[];
}> {
  const perFile: PerFileUploadResult[] = [];
  const failures: PendingUploadErrorItem[] = [];
  let successCount = 0;
  const n = params.files.length;

  for (let i = 0; i < n; i++) {
    const file = params.files[i];
    const mime = mimeFromPatientUploadFile(file);
    if (!mime) {
      const message = "File must be PNG or JPEG.";
      perFile.push({ ok: false, step: "validation", message, fileName: file.name });
      failures.push({ fileName: file.name, step: "validation", message });
      params.onOverallProgress?.(Math.round(((i + 1) / n) * 100));
      continue;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      const message = `File exceeds max size (${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB).`;
      perFile.push({ ok: false, step: "validation", message, fileName: file.name });
      failures.push({ fileName: file.name, step: "validation", message });
      params.onOverallProgress?.(Math.round(((i + 1) / n) * 100));
      continue;
    }

    let blobUrl: string;
    try {
      const pathname = buildPatientImageBlobPath(params.clinicPatientId, file.name);
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload-token",
        onUploadProgress: ({ loaded, total }) => {
          if (total && params.onOverallProgress) {
            const fileFrac = loaded / total;
            const pct = ((i + fileFrac) / n) * 100;
            params.onOverallProgress(Math.min(99, Math.round(pct)));
          }
        },
      });
      blobUrl = blob.url;
    } catch (e) {
      const raw = e instanceof Error ? e.message : "Unknown error";
      const msg = enrichVercelBlobClientError(raw);
      const lower = raw.toLowerCase();
      const step =
        lower.includes("token") ||
        lower.includes("authorize") ||
        lower.includes("401") ||
        lower.includes("403") ||
        /store does not exist/i.test(raw)
          ? "upload_token"
          : "blob_upload";
      perFile.push({ ok: false, step, message: msg || "Could not upload to storage.", fileName: file.name });
      failures.push({ fileName: file.name, step, message: msg || "Could not upload to storage." });
      params.onOverallProgress?.(Math.round(((i + 1) / n) * 100));
      continue;
    }

    try {
      const regRes = await fetch(`/api/patients/${params.patientRecordId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blobUrl,
          originalMimeType: mime,
        }),
      });
      const regJson = (await regRes.json()) as { ok?: boolean; error?: string };
      if (!regRes.ok || !regJson.ok) {
        const message = regJson.error ?? `Server responded with ${regRes.status}.`;
        perFile.push({ ok: false, step: "database_save", message, fileName: file.name });
        failures.push({ fileName: file.name, step: "database_save", message });
        params.onOverallProgress?.(Math.round(((i + 1) / n) * 100));
        continue;
      }
      perFile.push({ ok: true });
      successCount += 1;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Network error while saving image record.";
      perFile.push({ ok: false, step: "database_save", message: msg, fileName: file.name });
      failures.push({ fileName: file.name, step: "database_save", message: msg });
    }
    params.onOverallProgress?.(Math.round(((i + 1) / n) * 100));
  }

  params.onOverallProgress?.(100);
  return { perFile, successCount, failures };
}
