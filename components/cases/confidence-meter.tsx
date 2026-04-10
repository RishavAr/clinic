"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ConfidenceMeter({ value, className }: { value: number; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 1000) / 10;
  const reduce = useReducedMotion();
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className={cn("flex items-center gap-5", className)}>
      <div className="relative size-24 shrink-0">
        <svg className="-rotate-90 size-full" viewBox="0 0 80 80" aria-hidden>
          <circle cx="40" cy="40" r="36" fill="none" className="stroke-muted/40" strokeWidth="8" />
          <motion.circle
            cx="40"
            cy="40"
            r="36"
            fill="none"
            className="stroke-cyan-500 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={reduce ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: reduce ? 0 : 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-lg font-bold tabular-nums text-foreground">{pct}%</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">conf.</span>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Model confidence</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Higher values indicate stronger agreement with the predicted screening label. Always interpret alongside
          clinical context.
        </p>
      </div>
    </div>
  );
}
