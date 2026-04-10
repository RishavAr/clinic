"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HoverCard } from "@/components/motion/hover-card";
import { StaggerContainer, StaggerItem } from "@/components/motion";
import { Activity, Scan, Sparkles } from "lucide-react";

export function HeroFallbackVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-[min(48vh,480px)] w-full flex-col items-center justify-center gap-4 md:w-[50%]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(34,211,238,0.2),transparent_55%)]" />
      <StaggerContainer className="relative z-[1] grid w-full max-w-sm gap-3">
        <StaggerItem>
          <HoverCard className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <Scan className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-cyan-200/80">Live capture</p>
                <p className="text-sm text-white/90">Wand-aligned oral scan</p>
              </div>
            </div>
          </HoverCard>
        </StaggerItem>
        <StaggerItem>
          <HoverCard className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                <Activity className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-sky-200/80">AI triage</p>
                <p className="text-sm text-white/90">Structured screening signal</p>
              </div>
            </div>
          </HoverCard>
        </StaggerItem>
        <StaggerItem>
          <HoverCard className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                <Sparkles className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-teal-200/80">Clinic workflow</p>
                <p className="text-sm text-white/90">Dashboard-ready in seconds</p>
              </div>
            </div>
          </HoverCard>
        </StaggerItem>
      </StaggerContainer>
      {!reduce ? (
        <motion.div
          className="absolute bottom-8 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-cyan-400/20 blur-2xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        />
      ) : null}
    </div>
  );
}
