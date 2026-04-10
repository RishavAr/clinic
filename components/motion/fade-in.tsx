"use client";

import { motion, useReducedMotion } from "framer-motion";
import { fadeInVariants, reducedTransition } from "@/lib/motion";
import type { HTMLMotionProps } from "framer-motion";

type Props = HTMLMotionProps<"div"> & { className?: string };

export function FadeIn({ children, className, ...props }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={fadeInVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      transition={reduce ? reducedTransition : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}
