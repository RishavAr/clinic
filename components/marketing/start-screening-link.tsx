"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

const NEXT = "/patients/new";

export function StartScreeningLink({ className }: { className?: string }) {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/check");
        const json = (await res.json()) as {
          ok?: boolean;
          data?: { authenticated?: boolean; signupEnabled?: boolean };
        };
        if (cancelled || !json.ok || !json.data) return;
        const { authenticated, signupEnabled } = json.data;
        if (authenticated) {
          setHref(NEXT);
        } else if (signupEnabled) {
          setHref(`/signup?next=${encodeURIComponent(NEXT)}`);
        } else {
          setHref(`/login?next=${encodeURIComponent(NEXT)}`);
        }
      } catch {
        if (!cancelled) setHref(`/login?next=${encodeURIComponent(NEXT)}`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const to = href ?? `/login?next=${encodeURIComponent(NEXT)}`;

  return (
    <Link
      href={to}
      className={cn(
        buttonVariants({ size: "lg" }),
        "group gap-2 border border-cyan-400/40 bg-gradient-to-b from-cyan-500 to-sky-600 text-white shadow-[0_0_32px_-8px_rgba(34,211,238,0.55)]",
        className,
      )}
    >
      Start screening
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
