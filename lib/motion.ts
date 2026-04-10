import type { Transition, Variants } from "framer-motion";

/** Premium ease — calm deceleration */
export const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const transitionFast: Transition = { duration: 0.35, ease: easeOutExpo };
export const transitionMedium: Transition = { duration: 0.55, ease: easeOutExpo };
export const transitionSlow: Transition = { duration: 0.75, ease: easeOutExpo };

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: transitionMedium,
  },
};

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: transitionMedium },
};

export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: transitionMedium },
};

/** When reduced motion: collapse to instant / opacity only */
export const reducedTransition: Transition = { duration: 0.01 };
