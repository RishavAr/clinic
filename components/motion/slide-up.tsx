"use client";

import { motion, useReducedMotion } from "framer-motion";
import { reducedTransition, slideUpVariants } from "@/lib/motion";
import type { HTMLMotionProps } from "framer-motion";

type Props = HTMLMotionProps<"div"> & { className?: string };

export function SlideUp({ children, className, ...props }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={slideUpVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-48px" }}
      transition={reduce ? reducedTransition : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}
