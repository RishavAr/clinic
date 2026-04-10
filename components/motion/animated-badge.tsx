"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof Badge> & { pulse?: boolean };

export function AnimatedBadge({ className, pulse, children, ...props }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className="inline-flex"
      animate={
        reduce || !pulse
          ? undefined
          : {
              boxShadow: [
                "0 0 0 0 rgba(34, 211, 238, 0.35)",
                "0 0 0 8px rgba(34, 211, 238, 0)",
              ],
            }
      }
      transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
    >
      <Badge className={cn(className)} {...props}>
        {children}
      </Badge>
    </motion.span>
  );
}
