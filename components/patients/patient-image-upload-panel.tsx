"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { Upload, FileImage, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { mimeFromPatientUploadFile } from "@/lib/patients/upload-mime";
import { uploadPatientImageFiles } from "@/components/patients/patient-upload-files";
import { formatUploadStepMessage, UPLOAD_STEPS } from "@/lib/patients/upload-step-labels";

const ACCEPT = "image/png,image/jpeg,.png,.jpg,.jpeg";

type RowStatus = "queued" | "uploading" | "done" | "error";

type FileRow = {
  id: string;
  file: File;
  preview: string;
  status: RowStatus;
  message?: string;
};

type Props = {
  patientRecordId: string;
  clinicPatientId: string;
  hasExistingImages: boolean;
  onAfterUpload: () => Promise<void>;
};

export function PatientImageUploadPanel({
  patientRecordId,
  clinicPatientId,
  hasExistingImages,
  onAfterUpload,
}: Props) {
  const [rows, setRows] = useState<FileRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [overallPct, setOverallPct] = useState<number | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setBatchError(null);
    setRows((prev) => {
      const next = [...prev];
      for (const file of arr) {
        if (file.size > MAX_UPLOAD_BYTES) {
          setBatchError(`“${file.name}” is too large (max ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB).`);
          continue;
        }
        const mime = mimeFromPatientUploadFile(file);
        if (!mime) {
          setBatchError(`“${file.name}” is not PNG or JPEG.`);
          continue;
        }
        next.push({
          file,
          id: crypto.randomUUID(),
          preview: URL.createObjectURL(file),
          status: "queued",
        });
      }
      return next;
    });
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => {
      const t = prev.find((x) => x.id === id);
      if (t) URL.revokeObjectURL(t.preview);
      return prev.filter((x) => x.id !== id);
    });
  }, []);

  const onDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    if (e.type === "dragleave") setDragActive(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  async function runUpload() {
    const toUpload = rows.filter((r) => r.status === "queued" || r.status === "error");
    if (toUpload.length === 0) return;

    setBusy(true);
    setBatchError(null);
    setOverallPct(0);

    const files = toUpload.map((r) => r.file);
    for (const r of toUpload) {
      setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: "uploading" as const } : x)));
    }

    const { perFile, successCount } = await uploadPatientImageFiles({
      patientRecordId,
      clinicPatientId,
      files,
      onOverallProgress: setOverallPct,
    });

    setRows((prev) =>
      prev.map((row) => {
        const idx = toUpload.findIndex((t) => t.id === row.id);
        if (idx === -1) return row;
        const r = perFile[idx];
        if (!r) return { ...row, status: "error" as const, message: "Unknown upload result." };
        if (r.ok) return { ...row, status: "done" as const, message: undefined };
        return {
          ...row,
          status: "error" as const,
          message: formatUploadStepMessage(r.step, r.fileName, r.message),
        };
      }),
    );

    if (successCount > 0) {
      await onAfterUpload();
    }

    setBusy(false);
    setOverallPct(null);
  }

  const queuedCount = rows.filter((r) => r.status === "queued" || r.status === "error").length;

  return (
    <div
      data-testid="patient-upload-panel"
      className="space-y-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
    >
      <div>
        <h2 className="font-heading text-lg font-semibold text-foreground">
          {hasExistingImages ? "Upload more images" : "Upload images"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          PNG or JPEG, multiple files. Images are stored in your Vercel Blob workspace under{" "}
          <span className="font-mono text-xs">patients/&lt;id&gt;/…</span>
        </p>
      </div>

      {batchError ? (
        <Alert variant="destructive">
          <AlertDescription>{batchError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label>Files</Label>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          id={`patient-upload-${patientRecordId}`}
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onClick={() => inputRef.current?.click()}
          onDragEnter={onDrag}
          onDragLeave={onDrag}
          onDragOver={onDrag}
          onDrop={onDrop}
          className={cn(
            "cursor-pointer rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-all",
            dragActive
              ? "border-cyan-500 bg-cyan-500/10"
              : "border-border/80 bg-muted/20 hover:border-cyan-500/40",
          )}
        >
          <Upload className="mx-auto size-7 text-cyan-600 dark:text-cyan-400" aria-hidden />
          <p className="mt-2 text-sm font-medium text-foreground">Drop images here or click to browse</p>
          <p className="mt-1 text-xs text-muted-foreground">Max {Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB each</p>
        </div>
      </div>

      <AnimatePresence>
        {busy && overallPct != null ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Upload progress</p>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500"
                initial={{ width: 0 }}
                animate={{ width: `${overallPct}%` }}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {rows.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2" data-testid="patient-upload-file-list">
          {rows.map((row) => (
            <li
              key={row.id}
              className="relative flex items-start gap-3 rounded-xl border border-border/80 bg-muted/20 p-2 pr-10"
              data-upload-status={row.status}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={row.preview} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1 py-0.5">
                <p className="truncate text-sm font-medium">{row.file.name}</p>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  {row.status === "queued" ? (
                    <>
                      <FileImage className="size-3.5" aria-hidden />
                      Queued
                    </>
                  ) : null}
                  {row.status === "uploading" ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      Uploading…
                    </>
                  ) : null}
                  {row.status === "done" ? (
                    <>
                      <CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden />
                      Saved
                    </>
                  ) : null}
                  {row.status === "error" ? (
                    <>
                      <AlertCircle className="size-3.5 text-destructive" aria-hidden />
                      Failed
                    </>
                  ) : null}
                </div>
                {row.message ? <p className="mt-1 text-xs text-destructive">{row.message}</p> : null}
              </div>
              {!busy ? (
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Remove"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileImage className="size-4 shrink-0" aria-hidden />
          No files queued.
        </p>
      )}

      <Button type="button" disabled={busy || queuedCount === 0} onClick={() => void runUpload()} className="w-full sm:w-auto">
        {busy ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
            Uploading…
          </>
        ) : (
          `Upload${queuedCount ? ` ${queuedCount} image${queuedCount === 1 ? "" : "s"}` : ""}`
        )}
      </Button>

      <p className="text-[11px] text-muted-foreground">
        Steps: {UPLOAD_STEPS.upload_token} → {UPLOAD_STEPS.blob_upload} → {UPLOAD_STEPS.database_save}. If something fails,
        the message names the step and file.
      </p>
    </div>
  );
}
