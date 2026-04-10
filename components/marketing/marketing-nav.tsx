"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { Wordmark } from "@/components/marketing/wordmark";
import { StartScreeningLink } from "@/components/marketing/start-screening-link";

export function MarketingNav() {
  const [signupEnabled, setSignupEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/check");
        const json = (await res.json()) as { ok?: boolean; data?: { signupEnabled?: boolean } };
        if (!cancelled && json.ok && json.data?.signupEnabled) setSignupEnabled(true);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <motion.header
      className="fixed top-0 z-50 w-full border-b border-white/10 bg-slate-950/70 backdrop-blur-xl"
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 rounded-lg">
          <Wordmark size="sm" />
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-2">
          {signupEnabled ? (
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-slate-200 hover:bg-white/10 hover:text-white",
              )}
            >
              Sign up
            </Link>
          ) : null}
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "text-slate-200 hover:bg-white/10 hover:text-white",
            )}
          >
            Sign in
          </Link>
          <StartScreeningLink
            className={cn(
              buttonVariants({ size: "sm" }),
              "border border-cyan-400/40 bg-gradient-to-b from-cyan-500/90 to-sky-600/90 text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)] hover:from-cyan-400 hover:to-sky-500",
            )}
          />
        </nav>
      </div>
    </motion.header>
  );
}
