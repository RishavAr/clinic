"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Upload, FileImage, Sparkles } from "lucide-react";

const ACCEPT = "image/png,image/jpeg,.png,.jpg,.jpeg";

function mimeFromFile(file: File): "image/png" | "image/jpeg" | null {
  if (file.type === "image/png") return "image/png";
  if (file.type === "image/jpeg") return "image/jpeg";
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

export function NewCaseForm() {
  const router = useRouter();
  const [patientRef, setPatientRef] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceType, setSourceType] = useState<"WAND_UPLOAD" | "MANUAL_UPLOAD">("WAND_UPLOAD");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onPick = useCallback((f: File | null) => {
    setFile(f);
    setError(null);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return f ? URL.createObjectURL(f) : null;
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
      const f = e.dataTransfer.files?.[0];
      if (f) onPick(f);
    },
    [onPick],
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(`File too large (max ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB).`);
      return;
    }
    const mime = mimeFromFile(file);
    if (!mime) {
      setError("Only PNG or JPEG images are allowed.");
      return;
    }

    setLoading(true);
    setProgress(0);
    try {
      const safeName = `oral/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const blob = await upload(safeName, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload-token",
        onUploadProgress: ({ loaded, total }) => {
          if (total) setProgress(Math.round((loaded / total) * 100));
        },
      });

      const res = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientRef: patientRef.trim(),
          notes: notes.trim() || undefined,
          sourceType,
          blobUrl: blob.url,
          originalMimeType: mime,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; data?: { case?: { id: string } }; error?: string };
      if (!res.ok || !data.ok || !data.data?.case?.id) {
        setError(data.error ?? "Could not create case");
        return;
      }
      router.push(`/cases/${data.data.case.id}`);
    } catch {
      setError("Upload failed. Check your connection and try again.");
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
            <motion.div
              className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"
              animate={{ top: ["15%", "85%", "15%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              aria-hidden
            />
            <Sparkles className="size-10 text-cyan-500" aria-hidden />
            <p className="mt-3 text-sm font-medium text-foreground">Uploading & creating case…</p>
            {progress !== null ? (
              <div className="mt-4 h-2 w-48 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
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

      <motion.div className="grid gap-6 md:grid-cols-2" layout>
        <div className="space-y-2">
          <Label htmlFor="patientRef">Patient reference ID</Label>
          <Input
            id="patientRef"
            value={patientRef}
            onChange={(e) => setPatientRef(e.target.value)}
            placeholder="e.g. CLINIC-2026-00042"
            required
            maxLength={128}
            className="border-border/80 bg-background/80"
          />
        </div>

        <div className="space-y-2">
          <Label>Source</Label>
          <Select value={sourceType} onValueChange={(v) => setSourceType(v as typeof sourceType)}>
            <SelectTrigger className="border-border/80 bg-background/80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WAND_UPLOAD">Wand upload</SelectItem>
              <SelectItem value="MANUAL_UPLOAD">Manual upload</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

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
        <Label>Oral image (PNG or JPEG)</Label>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          id="image"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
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
            "group relative cursor-pointer rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all",
            dragActive
              ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_40px_-12px_rgba(34,211,238,0.45)]"
              : "border-border/80 bg-muted/20 hover:border-cyan-500/40 hover:bg-muted/40",
          )}
        >
          <motion.div
            className="mx-auto flex max-w-sm flex-col items-center gap-3"
            animate={dragActive ? { scale: 1.02 } : { scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <div className="flex size-14 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
              {file ? <FileImage className="size-7" aria-hidden /> : <Upload className="size-7" aria-hidden />}
            </div>
            <div>
              <p className="font-medium text-foreground">
                {file ? file.name : "Drop an image here, or click to browse"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">PNG or JPEG · max {Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB</p>
            </div>
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              className="relative overflow-hidden rounded-xl border border-cyan-500/20 bg-muted/30 p-2"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Preview" className="mx-auto max-h-56 rounded-lg object-contain" />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {progress !== null && !loading ? (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Uploading… {progress}%
          </p>
        ) : null}
      </div>

      <Button type="submit" disabled={loading} className="w-full sm:w-auto" size="lg">
        {loading ? "Working…" : "Upload & create case"}
      </Button>
    </motion.form>
  );
}
