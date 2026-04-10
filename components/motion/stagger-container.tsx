"use client";

import { motion, useReducedMotion } from "framer-motion";
import { reducedTransition, staggerContainer } from "@/lib/motion";
import type { HTMLMotionProps } from "framer-motion";

type Props = HTMLMotionProps<"div"> & { className?: string };

export function StaggerContainer({ children, className, ...props }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={staggerContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-32px" }}
      transition={reduce ? reducedTransition : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}
