"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { HTMLMotionProps } from "framer-motion";

type Props = HTMLMotionProps<"div"> & {
  className?: string;
  glow?: boolean;
};

export function HoverCard({ children, className, glow, ...props }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 shadow-lg backdrop-blur-md transition-shadow dark:border-white/10 dark:bg-white/[0.04]",
        glow && "shadow-[0_0_40px_-12px_rgba(34,211,238,0.35)]",
        className,
      )}
      whileHover={
        reduce
          ? undefined
          : {
              y: -4,
              boxShadow: "0 24px 48px -12px rgba(15, 23, 42, 0.25), 0 0 40px -16px rgba(34, 211, 238, 0.2)",
            }
      }
      whileTap={reduce ? undefined : { scale: 0.995 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
