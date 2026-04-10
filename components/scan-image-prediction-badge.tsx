"use client";

import { Badge } from "@/components/ui/badge";
import type { ScanImagePredictionStatus } from "@prisma/client";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const styles: Record<ScanImagePredictionStatus, string> = {
  UPLOADED:
    "border-slate-200/80 bg-slate-100/90 text-slate-800 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-100",
  QUEUED: "border-blue-200/80 bg-blue-100/90 text-blue-950 dark:border-blue-800 dark:bg-blue-950/80 dark:text-blue-100",
  PROCESSING:
    "border-amber-200/80 bg-amber-100/90 text-amber-950 dark:border-amber-800 dark:bg-amber-950/80 dark:text-amber-100",
  COMPLETED:
    "border-emerald-200/80 bg-emerald-100/90 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-100",
  FAILED: "border-red-200/80 bg-red-100/90 text-red-950 dark:border-red-800 dark:bg-red-950/80 dark:text-red-100",
};

export function ScanImagePredictionBadge({ status }: { status: ScanImagePredictionStatus }) {
  const label = status.replace(/_/g, " ").toLowerCase();
  const reduce = useReducedMotion();
  const pulse = status === "PROCESSING" && !reduce;

  return (
    <motion.span
      className="inline-flex"
      animate={
        pulse
          ? { boxShadow: ["0 0 0 0 rgba(34, 211, 238, 0.35)", "0 0 0 10px rgba(34, 211, 238, 0)"] }
          : undefined
      }
      transition={{ duration: 2, repeat: pulse ? Infinity : 0, ease: "easeOut" }}
    >
      <Badge
        className={cn(
          "border font-medium capitalize shadow-sm",
          styles[status],
          status === "PROCESSING" && "ring-1 ring-amber-400/30",
        )}
      >
        {label}
      </Badge>
    </motion.span>
  );
}
