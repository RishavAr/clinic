"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "ghost";
};

export function GlowButton({ children, className, variant = "primary" }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={cn("inline-flex", className)}
      whileHover={reduce ? undefined : { scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      <span
        className={cn(
          "relative inline-flex rounded-xl",
          variant === "primary" &&
            "shadow-[0_0_24px_-4px_rgba(34,211,238,0.5)] ring-1 ring-cyan-400/30",
        )}
      >
        {children}
      </span>
    </motion.span>
  );
}
