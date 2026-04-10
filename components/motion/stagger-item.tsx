"use client";

import { motion, useReducedMotion } from "framer-motion";
import { reducedTransition, staggerItem } from "@/lib/motion";
import type { HTMLMotionProps } from "framer-motion";

type Props = HTMLMotionProps<"div"> & { className?: string };

export function StaggerItem({ children, className, ...props }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={staggerItem}
      transition={reduce ? reducedTransition : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}
