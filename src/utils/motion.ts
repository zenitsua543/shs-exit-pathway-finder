import type { Transition, Variants } from 'motion/react';

/**
 * Shared iOS 26-style motion language: physical springs with a touch of
 * overshoot, depth via scale, and controlled spring settling.
 */

export const SPRING = {
  /** Buttons, taps, toggles — fast with a crisp settle. */
  snappy: { type: 'spring', stiffness: 560, damping: 34, mass: 0.7 },
  /** Pages and large surfaces — smooth, no visible wobble. */
  smooth: { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 },
  /** Sheets and modals — a gentle, liquid overshoot. */
  sheet: { type: 'spring', stiffness: 380, damping: 30, mass: 0.85 },
  /** Small playful accents (badges, hubs, counters). */
  bouncy: { type: 'spring', stiffness: 420, damping: 18, mass: 0.8 },
  /** Scroll reveals — relaxed and calm. */
  gentle: { type: 'spring', stiffness: 170, damping: 24, mass: 1 },
} as const satisfies Record<string, Transition>;

const EASE_OUT_EXIT = [0.4, 0, 1, 1] as const;

/** Spread onto any motion.button / motion.a for the iOS press feel. */
export const PRESS = {
  whileHover: { scale: 1.025, y: -1 },
  whileTap: { scale: 0.95, y: 0 },
  transition: SPRING.snappy,
} as const;

/** Lighter press for large cards and list rows. */
export const PRESS_SOFT = {
  whileHover: { y: -3 },
  whileTap: { scale: 0.975 },
  transition: SPRING.snappy,
} as const;

export const PAGE_VARIANTS: Variants = {
  enter: { opacity: 0, y: 18, scale: 0.985 },
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.smooth, opacity: { duration: 0.24, ease: 'easeOut' } },
  },
  exit: {
    opacity: 0,
    y: -7,
    scale: 0.992,
    transition: { duration: 0.14, ease: EASE_OUT_EXIT },
  },
};

export const BACKDROP_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.24, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: 'easeIn', delay: 0.04 } },
};

export const SHEET_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 38, scale: 0.965 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...SPRING.sheet,
      opacity: { duration: 0.2, ease: 'easeOut' },
    },
  },
  exit: {
    opacity: 0,
    y: 32,
    scale: 0.95,
    transition: { duration: 0.18, ease: EASE_OUT_EXIT },
  },
};

/** Drop-down panels that grow from their trigger (e.g. the mobile menu). */
export const DROPDOWN_VARIANTS: Variants = {
  hidden: { opacity: 0, y: -8, scale: 0.975 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.sheet, opacity: { duration: 0.18 } },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.985,
    transition: { duration: 0.14, ease: EASE_OUT_EXIT },
  },
};

/** Directional step transitions inside modals. Pass `custom={direction}`. */
export const STEP_VARIANTS: Variants = {
  enter: (direction: number = 1) => ({
    opacity: 0,
    x: 36 * direction,
    scale: 0.98,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { ...SPRING.smooth, opacity: { duration: 0.18 } },
  },
  exit: (direction: number = 1) => ({
    opacity: 0,
    x: -28 * direction,
    scale: 0.98,
    transition: { duration: 0.14, ease: EASE_OUT_EXIT },
  }),
};

/** Scroll-triggered reveal for sections and cards. */
export const REVEAL_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.gentle, opacity: { duration: 0.32 } },
  },
};

export const STAGGER_CONTAINER: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.035, delayChildren: 0.015 } },
};

export const STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.smooth, opacity: { duration: 0.24 } },
  },
};

/** Floating docks and bottom bars that rise into place. */
export const DOCK_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.94 },
  visible: { opacity: 1, y: 0, scale: 1, transition: SPRING.sheet },
  exit: { opacity: 0, y: 32, scale: 0.96, transition: { duration: 0.16, ease: EASE_OUT_EXIT } },
};
