import type { Transition, Variants } from 'motion/react';

/**
 * Shared iOS 26-style motion language: physical springs with a touch of
 * overshoot, depth via scale, and controlled spring settling.
 */

export const SPRING = {
  /** Buttons, taps, toggles — fast with a crisp settle. */
  snappy: { type: 'spring', stiffness: 580, damping: 35, mass: 0.65 },
  /** Segmented tabs & sliding nav indicators — crisp, zero sloppy wobble. */
  tab: { type: 'spring', stiffness: 520, damping: 38, mass: 0.7 },
  /** Pages and large surfaces — smooth, no visible wobble. */
  smooth: { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 },
  /** Sheets and modals — fast, crisp, zero sluggish lag. */
  sheet: { type: 'spring', stiffness: 540, damping: 36, mass: 0.65 },
  /** Small playful accents (badges, hubs, counters). */
  bouncy: { type: 'spring', stiffness: 440, damping: 24, mass: 0.75 },
  /** Scroll reveals — crisp and responsive. */
  gentle: { type: 'spring', stiffness: 260, damping: 28, mass: 0.85 },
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

export const PAGE_BLUR_EASE = [0.22, 1, 0.36, 1] as const;

/** Compositor-only GPU page entrance (zero animating backdrop-filter lag). */
export const PAGE_BLUR_ENTER = {
  initial: { opacity: 0.01, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.18, ease: PAGE_BLUR_EASE },
} as const;

export const PAGE_BLUR_REDUCED = {
  initial: { opacity: 0.92 },
  animate: { opacity: 1 },
  transition: { duration: 0.12, ease: 'easeOut' },
} as const;

/** Compositor-only scroll & load-in entrance for cards (60-90fps safe). */
export function cardScrollRevealProps(index: number = 0) {
  const delay = Math.min((index % 6) * 0.025, 0.12);
  return {
    initial: { opacity: 0, y: 16, scale: 0.99 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.04 } as const,
    transition: {
      opacity: { duration: 0.2, ease: PAGE_BLUR_EASE, delay },
      y: { duration: 0.26, ease: PAGE_BLUR_EASE, delay },
      scale: { duration: 0.26, ease: PAGE_BLUR_EASE, delay },
    },
  };
}

export const PAGE_VARIANTS: Variants = {
  enter: { opacity: 0, y: 12, scale: 0.992 },
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.smooth, opacity: { duration: 0.18, ease: 'easeOut' } },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.994,
    transition: { duration: 0.12, ease: EASE_OUT_EXIT },
  },
};

export const BACKDROP_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.14, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: 'easeIn' } },
};

export const SHEET_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.982 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...SPRING.sheet,
      opacity: { duration: 0.14, ease: 'easeOut' },
    },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.986,
    transition: { duration: 0.12, ease: EASE_OUT_EXIT },
  },
};

/** Top-anchored quick search modal descending smoothly from the header search bar. */
export const SEARCH_SHEET_VARIANTS: Variants = {
  hidden: { opacity: 0, y: -12, scale: 0.978 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...SPRING.sheet,
      opacity: { duration: 0.14, ease: 'easeOut' },
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.984,
    transition: { duration: 0.11, ease: EASE_OUT_EXIT },
  },
};

/** Drop-down panels that grow from their trigger (e.g. the mobile menu). */
export const DROPDOWN_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.snappy, opacity: { duration: 0.12, ease: 'easeOut' } },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.984,
    transition: { duration: 0.11, ease: EASE_OUT_EXIT },
  },
};

/** Directional step transitions inside modals. Pass `custom={direction}`. */
export const STEP_VARIANTS: Variants = {
  enter: (direction: number = 1) => ({
    opacity: 0,
    x: 24 * direction,
    scale: 0.988,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { ...SPRING.snappy, opacity: { duration: 0.14, ease: 'easeOut' } },
  },
  exit: (direction: number = 1) => ({
    opacity: 0,
    x: -18 * direction,
    scale: 0.988,
    transition: { duration: 0.1, ease: EASE_OUT_EXIT },
  }),
};

/** Scroll-triggered reveal for sections and cards. */
export const REVEAL_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.gentle, opacity: { duration: 0.24 } },
  },
};

export const STAGGER_CONTAINER: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.025, delayChildren: 0.01 } },
};

export const STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...SPRING.snappy, opacity: { duration: 0.18 } },
  },
};

/** Floating docks and bottom bars that rise into place. */
export const DOCK_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: SPRING.sheet },
  exit: { opacity: 0, y: 20, scale: 0.97, transition: { duration: 0.12, ease: EASE_OUT_EXIT } },
};
