"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { motion } from "framer-motion";
import {
  Camera,
  Cpu,
  Layers,
  ShieldCheck,
  Stethoscope,
  Workflow,
} from "lucide-react";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { HeroCanvasArea } from "@/components/marketing/hero-canvas-area";
import { HeroFallbackVisual } from "@/components/marketing/hero-fallback-visual";
import { Wordmark } from "@/components/marketing/wordmark";
import { FadeIn, SectionReveal, SlideUp, StaggerContainer, StaggerItem, HoverCard } from "@/components/motion";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { StartScreeningLink } from "@/components/marketing/start-screening-link";

function DisclaimerSection() {
  return (
    <SectionReveal className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <div className="rounded-2xl border border-amber-400/25 bg-amber-950/40 p-6 text-amber-50 shadow-[0_0_40px_-12px_rgba(251,191,36,0.25)] backdrop-blur-sm">
        <h2 className="font-heading text-lg font-semibold text-amber-100">Screening support disclaimer</h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-100/85">
          OralScreen AI is for screening support and triage assistance only. It does not provide a diagnosis. Clinical
          decisions remain with licensed providers and your institution&apos;s protocols.
        </p>
      </div>
    </SectionReveal>
  );
}

export function MarketingLanding() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(56,189,248,0.18),transparent_50%),radial-gradient(ellipse_80%_50%_at_100%_50%,rgba(34,211,238,0.08),transparent_45%),linear-gradient(180deg,#020617_0%,#0f172a_45%,#020617_100%)]" />
      <MarketingNav />

      <main className="relative pt-20">
        {/* Hero */}
        <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-12 md:px-6 md:pb-28 md:pt-16">
          <div className="relative grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-8">
            <div className="relative z-[1] max-w-xl">
              <motion.p
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-200/90"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05, duration: 0.45 }}
              >
                <span className="size-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_2px_rgba(34,211,238,0.6)]" />
                Clinical AI workflow
              </motion.p>
              <motion.h1
                className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-balance text-white md:text-5xl lg:text-[3.25rem]"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                Oral screening that keeps pace with your clinic.
              </motion.h1>
              <motion.p
                className="mt-5 text-lg leading-relaxed text-slate-400 md:text-xl"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                Fast, image-based oral lesion review and triage assistance—wired to your own inference stack. Built for
                modern operators who need trust, speed, and a dashboard investors understand.
              </motion.p>
              <motion.p
                className="mt-4 text-sm text-slate-500"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.45 }}
              >
                Trusted workflow for wand and manual camera captures. No diagnosis claims—structured signals for your
                team.
              </motion.p>
              <motion.div
                className="mt-8 flex flex-wrap gap-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <StartScreeningLink />
                <Link
                  href="/dashboard"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "border-white/15 bg-white/5 text-white hover:bg-white/10",
                  )}
                >
                  View dashboard
                </Link>
              </motion.div>
            </div>

            <div className="relative min-h-[320px] lg:min-h-[440px]">
              {reduceMotion ? <HeroFallbackVisual /> : <HeroCanvasArea />}
              {!reduceMotion ? (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-slate-950/90 md:to-slate-950/70" />
              ) : null}
            </div>
          </div>
        </section>

        {/* Trusted workflow */}
        <SectionReveal className="border-y border-white/5 bg-slate-950/50 py-20 backdrop-blur-sm">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <SlideUp>
              <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/80">
                How it works
              </p>
              <h2 className="font-heading mt-3 text-center text-3xl font-bold text-white md:text-4xl">
                A trusted capture-to-insight loop
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-center text-slate-400">
                Upload once, normalize for your model, review structured output in a clinical-grade UI—without
                changing your backend contracts.
              </p>
            </SlideUp>
            <StaggerContainer className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Camera,
                  title: "Capture",
                  body: "Wand or manual PNG/JPEG uploads with secure Blob storage and safe filenames.",
                },
                {
                  icon: Cpu,
                  title: "Analyze",
                  body: "Server-side RGB normalization and pluggable inference—mock today, your API tomorrow.",
                },
                {
                  icon: Layers,
                  title: "Review",
                  body: "Label, confidence, explanation, and model version in one calm dashboard.",
                },
              ].map((step) => (
                <StaggerItem key={step.title}>
                  <HoverCard className="h-full p-6">
                    <step.icon className="size-9 text-cyan-400" aria-hidden />
                    <h3 className="font-heading mt-4 text-lg font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.body}</p>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </SectionReveal>

        {/* Why clinics */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <FadeIn>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400/90">Why clinics need this</p>
                <h2 className="font-heading mt-3 text-3xl font-bold text-white md:text-4xl">
                  Triage load is rising. Visual workflows are still fragmented.
                </h2>
                <p className="mt-4 text-slate-400 leading-relaxed">
                  OralScreen AI centralizes image intake, model handoff, and review—so your team spends less time wrangling
                  files and more time on patient decisions. Framed explicitly as screening support, not diagnosis.
                </p>
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex gap-3">
                    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" aria-hidden />
                    <span>Privacy-minded by design: clinic reference IDs, no names baked into the MVP flow.</span>
                  </li>
                  <li className="flex gap-3">
                    <Stethoscope className="mt-0.5 size-5 shrink-0 text-cyan-400" aria-hidden />
                    <span>Built for operators who need a credible demo for investors and clinical advisors.</span>
                  </li>
                  <li className="flex gap-3">
                    <Workflow className="mt-0.5 size-5 shrink-0 text-sky-400" aria-hidden />
                    <span>Swap inference providers without redesigning the product surface.</span>
                  </li>
                </ul>
              </FadeIn>
              <SlideUp className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950 p-8 shadow-2xl shadow-cyan-500/5">
                <Wordmark size="lg" />
                <p className="mt-6 text-sm leading-relaxed text-slate-400">
                  &ldquo;We needed something that looked like a real company on demo day—not a science project. OralScreen
                  AI nails the balance between clinical restraint and modern product craft.&rdquo;
                </p>
                <p className="mt-4 text-xs font-medium text-cyan-400/80">— Typical startup narrative, your story here</p>
              </SlideUp>
            </div>
          </div>
        </section>

        {/* Product workflow */}
        <SectionReveal className="border-t border-white/5 bg-slate-900/30 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <h2 className="font-heading text-center text-3xl font-bold text-white md:text-4xl">Product workflow</h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-slate-400">
              From login to result card—every step is production-shaped, even in MVP.
            </p>
            <ol className="mx-auto mt-12 grid max-w-3xl gap-4">
              {[
                "Clinic user signs in with demo credentials.",
                "Create a case with patient reference ID and optional notes.",
                "Upload PNG/JPEG directly to secure blob storage.",
                "Run analysis—server normalizes the image and calls your inference provider.",
                "Review label, confidence, explanation, and model version in the dashboard.",
              ].map((text, i) => (
                <motion.li
                  key={i}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-slate-950/60 px-5 py-4 backdrop-blur-sm"
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-sm font-bold text-cyan-200">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-300">{text}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </SectionReveal>

        {/* Capabilities */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <FadeIn>
              <h2 className="font-heading text-center text-3xl font-bold text-white md:text-4xl">Key capabilities</h2>
            </FadeIn>
            <StaggerContainer className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                "Deterministic image normalization (RGB, max edge 1024)",
                "Vercel Blob client uploads with server-issued tokens",
                "Prisma + PostgreSQL for cases and inference history",
                "Mock or external HTTP inference—same UI either way",
              ].map((cap) => (
                <StaggerItem key={cap}>
                  <div className="h-full rounded-2xl border border-cyan-500/15 bg-gradient-to-b from-cyan-500/5 to-transparent p-5 text-sm text-slate-300">
                    {cap}
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        <DisclaimerSection />
      </main>

      <MarketingFooter />
    </div>
  );
}
