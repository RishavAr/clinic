"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ScanLine } from "lucide-react";

export function CaseImagePreview({
  imageUrl,
  patientRef,
  scanning,
}: {
  imageUrl: string;
  patientRef: string;
  scanning: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-cyan-500/15 bg-gradient-to-b from-slate-950/40 to-muted/30 shadow-inner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={`Oral image for ${patientRef}`}
        className="relative z-[1] max-h-80 w-full object-contain"
      />
      <AnimatePresence>
        {scanning ? (
          <motion.div
            className="pointer-events-none absolute inset-0 z-[2] flex flex-col items-center justify-center bg-slate-950/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_2px_rgba(34,211,238,0.4)]"
              animate={{ top: ["10%", "90%", "10%"] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
              aria-hidden
            />
            <div className="relative flex flex-col items-center gap-2 rounded-xl border border-cyan-400/30 bg-slate-950/80 px-5 py-4 shadow-lg glow-cyan">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                aria-hidden
              >
                <ScanLine className="size-7 text-cyan-400" />
              </motion.div>
              <p className="text-sm font-medium text-cyan-100">AI analyzing…</p>
              <p className="text-center text-xs text-slate-400">Normalizing image and running inference</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
