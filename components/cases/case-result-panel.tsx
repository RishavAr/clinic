"use client";

import { motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ConfidenceMeter } from "@/components/cases/confidence-meter";

type Result = {
  predictionLabel: string;
  confidence: number;
  explanation: string;
  modelVersion: string;
  createdAt: string;
  rawResponseJson: unknown;
};

export function CaseResultPanel({ result }: { result: Result | null }) {
  if (!result) {
    return (
      <motion.p
        className="text-sm text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        No result yet. Upload an image and run Analyze.
      </motion.p>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 via-transparent to-cyan-500/5 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          Screening label
        </p>
        <motion.p
          className="font-heading mt-2 text-2xl font-bold capitalize tracking-tight text-foreground"
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
        >
          {result.predictionLabel.replace(/_/g, " ")}
        </motion.p>
      </div>

      <ConfidenceMeter value={result.confidence} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border/80 bg-card/50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Model version</p>
          <p className="mt-1 font-mono text-xs text-foreground">{result.modelVersion}</p>
        </div>
        <div className="rounded-xl border border-border/80 bg-card/50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Recorded</p>
          <p className="mt-1 text-sm text-foreground">{new Date(result.createdAt).toLocaleString()}</p>
        </div>
      </div>

      <div className="rounded-xl border border-cyan-500/15 bg-cyan-500/[0.03] p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">Explanation</p>
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">{result.explanation}</p>
      </div>

      {process.env.NODE_ENV === "development" ? (
        <Accordion className="w-full" defaultValue={[]}>
          <AccordionItem value="json">
            <AccordionTrigger>Raw JSON (demo / internal)</AccordionTrigger>
            <AccordionContent>
              <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-3 text-xs">
                {JSON.stringify(result.rawResponseJson, null, 2)}
              </pre>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}
    </motion.div>
  );
}
