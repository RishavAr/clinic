"use client";

import { motion, useReducedMotion } from "framer-motion";
import { reducedTransition, slideUpVariants } from "@/lib/motion";
import type { ReactNode } from "react";

export function SectionReveal({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      id={id}
      className={className}
      variants={slideUpVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      transition={reduce ? reducedTransition : undefined}
    >
      {children}
    </motion.section>
  );
}
