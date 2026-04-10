"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Upload, FileImage, Sparkles, X } from "lucide-react";
import { mimeFromPatientUploadFile } from "@/lib/patients/upload-mime";
import { SourceType } from "@prisma/client";
import {
  describePatientWorkspaceNetworkFailure,
  formatPatientCreationError,
} from "@/lib/patients/upload-step-labels";
import { uploadPatientImageFiles } from "@/components/patients/patient-upload-files";
import { stashPendingUploadErrors } from "@/components/patients/session-upload-errors";

const ACCEPT = "image/png,image/jpeg,.png,.jpg,.jpeg";

type FileEntry = { file: File; id: string; preview: string };

export function NewPatientWorkflow() {
  const router = useRouter();
  const [patientId, setPatientId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceType, setSourceType] = useState<SourceType>(SourceType.MANUAL_UPLOAD);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number; pct: number } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setError(null);
    setFiles((prev) => {
      const next = [...prev];
      for (const file of arr) {
        if (file.size > MAX_UPLOAD_BYTES) {
          setError(`"${file.name}" is too large (max ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB).`);
          continue;
        }
        const mime = mimeFromPatientUploadFile(file);
        if (!mime) {
          setError(`"${file.name}" is not PNG or JPEG.`);
          continue;
        }
        const id = crypto.randomUUID();
        next.push({ file, id, preview: URL.createObjectURL(file) });
      }
      return next;
    });
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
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

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const pid = patientId.trim();
    if (!pid) {
      setError("Patient ID is required.");
      return;
    }

    setLoading(true);
    setProgress({ current: 0, total: Math.max(1, files.length + 1), pct: 0 });

    try {
      const createRes = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: pid,
          displayName: displayName.trim() || undefined,
          notes: notes.trim() || undefined,
          sourceType,
        }),
      });

      const bodyText = await createRes.text();
      let createJson: {
        ok?: boolean;
        data?: { patient?: { id: string; patientId: string }; existing?: boolean };
        error?: string;
      };
      try {
        createJson = JSON.parse(bodyText) as typeof createJson;
      } catch {
        const preview = bodyText.slice(0, 120).replace(/\s+/g, " ").trim();
        setError(
          formatPatientCreationError(
            `The server did not return JSON (HTTP ${createRes.status}). The Next.js app may be down, you may be on the wrong port, or a proxy returned HTML instead of the API. Response preview: ${preview || "(empty)"}`,
          ),
        );
        return;
      }

      if (!createRes.ok || !createJson.ok || !createJson.data?.patient?.id) {
        const detail = createJson.error ?? `HTTP ${createRes.status}`;
        setError(formatPatientCreationError(detail));
        return;
      }

      const recordId = createJson.data.patient.id;
      const clinicId = createJson.data.patient.patientId;
      const wasExisting = Boolean(createJson.data.existing);

      setProgress({ current: 1, total: Math.max(1, files.length + 1), pct: 15 });

      if (files.length === 0) {
        router.push(`/patients/${recordId}`);
        return;
      }

      const fileList = files.map((f) => f.file);
      const { failures } = await uploadPatientImageFiles({
        patientRecordId: recordId,
        clinicPatientId: clinicId,
        files: fileList,
        onOverallProgress: (pct) => {
          setProgress({
            current: 1,
            total: fileList.length,
            pct: Math.min(99, Math.max(15, pct)),
          });
        },
      });

      if (failures.length) {
        stashPendingUploadErrors(recordId, failures);
      }

      router.push(`/patients/${recordId}`);
      if (wasExisting && failures.length === 0) {
        /* optional: could toast "Opened existing workspace" — URL change is enough */
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      setError(formatPatientCreationError(describePatientWorkspaceNetworkFailure(msg)));
    } finally {
      setLoading(false);
      setProgress(null);
    }
  }

  return (
    <motion.form
      onSubmit={onSubmit}
      className="relative space-y-8 overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-lg md:p-8"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <AnimatePresence>
        {loading ? (
          <motion.div
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/75 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Sparkles className="size-10 text-cyan-500" aria-hidden />
            <p className="mt-3 text-sm font-medium text-foreground">Saving workspace & uploading…</p>
            {progress ? (
              <div className="mt-4 h-2 w-56 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.pct}%` }}
                />
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="patientId">Patient ID (required)</Label>
          <Input
            id="patientId"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="e.g. CLINIC-2026-00042"
            required
            maxLength={128}
            className="border-border/80 bg-background/80 font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            If this ID already exists, you&apos;ll be taken to that workspace so you can add more images—no duplicate
            error.
          </p>
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="displayName">Display name (optional)</Label>
          <Input
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Alias for dashboard only"
            maxLength={256}
            className="border-border/80 bg-background/80"
          />
        </div>
        <div className="space-y-2">
          <Label>Source</Label>
          <Select value={sourceType} onValueChange={(v) => setSourceType(v as SourceType)}>
            <SelectTrigger className="border-border/80 bg-background/80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WAND_UPLOAD">Wand upload</SelectItem>
              <SelectItem value="MANUAL_UPLOAD">Manual upload</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={2000}
          rows={3}
          className="border-border/80 bg-background/80"
        />
      </div>

      <div className="space-y-3">
        <Label>Images (optional — PNG or JPEG, multiple allowed)</Label>
        <p className="text-xs text-muted-foreground">
          You can create the workspace first and upload images from the patient page if you prefer.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          id="images"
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
            "group relative cursor-pointer rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all",
            dragActive
              ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_40px_-12px_rgba(34,211,238,0.45)]"
              : "border-border/80 bg-muted/20 hover:border-cyan-500/40 hover:bg-muted/40",
          )}
        >
          <div className="mx-auto flex max-w-md flex-col items-center gap-2">
            <Upload className="size-8 text-cyan-600 dark:text-cyan-400" aria-hidden />
            <p className="font-medium text-foreground">Drop images here or click to browse</p>
            <p className="text-xs text-muted-foreground">PNG or JPEG · max {Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB each</p>
          </div>
        </div>

        {files.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {files.map((entry) => (
              <li
                key={entry.id}
                className="relative flex gap-3 rounded-xl border border-border/80 bg-muted/20 p-2 pr-10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={entry.preview} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1 py-1">
                  <p className="truncate text-sm font-medium">{entry.file.name}</p>
                  <p className="text-xs text-muted-foreground">{(entry.file.size / 1024).toFixed(0)} KB</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(entry.id)}
                  className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Remove"
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileImage className="size-4 shrink-0" aria-hidden />
            No files selected yet — you can upload from the patient page after creating the workspace.
          </p>
        )}
      </div>

      <Button type="submit" disabled={loading} className="w-full sm:w-auto" size="lg">
        {loading ? "Working…" : files.length > 0 ? "Save workspace & upload" : "Create patient workspace"}
      </Button>
    </motion.form>
  );
}
