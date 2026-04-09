/**
 * Shared animation presets used across all micro-apps.
 *
 * Spring configs are for Moti / react-native-reanimated.
 * Transition helpers pair well with <MotiView> and useAnimatedStyle.
 */

import type { MotiTransitionProp } from "moti";

// ---------------------------------------------------------------------------
// Spring configurations
// ---------------------------------------------------------------------------

export const springs = {
  /** Playful, bouncy — action buttons, celebrations */
  bouncy: {
    type: "spring" as const,
    damping: 10,
    stiffness: 150,
    mass: 0.8,
  },

  /** Smooth, natural — cards, sheets */
  gentle: {
    type: "spring" as const,
    damping: 20,
    stiffness: 120,
    mass: 1,
  },

  /** Quick, snappy — toggles, micro-interactions */
  stiff: {
    type: "spring" as const,
    damping: 24,
    stiffness: 300,
    mass: 0.6,
  },
} as const;

// ---------------------------------------------------------------------------
// Moti transition helpers
// ---------------------------------------------------------------------------

export const transitions: Record<string, MotiTransitionProp> = {
  fadeIn: {
    type: "timing",
    duration: 300,
  },
  fadeOut: {
    type: "timing",
    duration: 200,
  },
  slideUp: springs.gentle,
  slideDown: springs.gentle,
  scalePulse: springs.bouncy,
};

// ---------------------------------------------------------------------------
// Moti preset states
// ---------------------------------------------------------------------------

/** Fade-in from invisible */
export const fadeIn = {
  from: { opacity: 0 },
  animate: { opacity: 1 },
  transition: transitions.fadeIn,
};

/** Fade-out to invisible */
export const fadeOut = {
  from: { opacity: 1 },
  animate: { opacity: 0 },
  transition: transitions.fadeOut,
};

/** Slide up into view with fade */
export const slideUp = {
  from: { opacity: 0, translateY: 16 },
  animate: { opacity: 1, translateY: 0 },
  transition: springs.gentle,
};

/** Slide down into view with fade */
export const slideDown = {
  from: { opacity: 0, translateY: -16 },
  animate: { opacity: 1, translateY: 0 },
  transition: springs.gentle,
};

/** Subtle scale pulse (great for emphasis) */
export const scalePulse = {
  from: { scale: 0.95, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  transition: springs.bouncy,
};

// ---------------------------------------------------------------------------
// Number animation helpers
// ---------------------------------------------------------------------------

/**
 * Reanimated shared-value animation config for smooth number transitions.
 * Use with `withTiming` or `withSpring`.
 */
export const numberTransitionConfig = {
  duration: 600,
};

/**
 * Staggered delay calculator for list items.
 * Returns a delay in ms based on index.
 */
export function staggerDelay(index: number, base = 80): number {
  return index * base;
}
