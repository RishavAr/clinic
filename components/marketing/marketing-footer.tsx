"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { Wordmark } from "@/components/marketing/wordmark";

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/80 py-16 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <motion.div
          className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-slate-900/90 via-slate-950 to-slate-900 p-8 shadow-[0_0_60px_-20px_rgba(34,211,238,0.35)] md:flex-row md:items-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
        >
          <div className="space-y-2">
            <Wordmark size="md" />
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Bring structured oral image screening into your clinic workflow. Investor-ready, provider-trusted UX.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ size: "lg" }),
                "border border-cyan-400/40 bg-gradient-to-b from-cyan-500 to-sky-600 text-white shadow-lg shadow-cyan-500/20",
              )}
            >
              Open dashboard
            </Link>
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "border-white/20 bg-white/5 text-white")}
            >
              Back to top
            </Link>
          </div>
        </motion.div>
        <p className="mt-10 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} OralScreen AI. Screening support only — not a medical device diagnosis.
        </p>
      </div>
    </footer>
  );
}
