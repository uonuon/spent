/**
 * Design system theme tokens for micro-apps.
 *
 * Each app category has its own color palette so every micro-app
 * feels distinct while still belonging to the same family.
 */

// ---------------------------------------------------------------------------
// Color palettes
// ---------------------------------------------------------------------------

export const colors = {
  /** Money apps — deep green / mint */
  money: {
    bg: "#f0fdf4",
    surface: "#dcfce7",
    surfaceAlt: "#bbf7d0",
    primary: "#16a34a",
    primaryDark: "#15803d",
    accent: "#22c55e",
    text: "#14532d",
    textSecondary: "#166534",
    muted: "#052e16",
  },

  /** Productivity apps — dark navy / electric blue */
  productivity: {
    bg: "#eff6ff",
    surface: "#dbeafe",
    surfaceAlt: "#bfdbfe",
    primary: "#2563eb",
    primaryDark: "#1d4ed8",
    accent: "#3b82f6",
    text: "#0f172a",
    textSecondary: "#1e3a5f",
    muted: "#020617",
  },

  /** Health apps — soft coral / warm peach */
  health: {
    bg: "#fff7ed",
    surface: "#ffedd5",
    surfaceAlt: "#fed7aa",
    primary: "#ea580c",
    primaryDark: "#c2410c",
    accent: "#f97316",
    text: "#7c2d12",
    textSecondary: "#9a3412",
    muted: "#431407",
  },

  /** Life / Social apps — purple / lavender */
  life: {
    bg: "#faf5ff",
    surface: "#f3e8ff",
    surfaceAlt: "#e9d5ff",
    primary: "#9333ea",
    primaryDark: "#7e22ce",
    accent: "#a855f7",
    text: "#581c87",
    textSecondary: "#6b21a8",
    muted: "#3b0764",
  },

  /** Shared neutrals */
  neutral: {
    white: "#ffffff",
    black: "#000000",
    50: "#fafafa",
    100: "#f5f5f5",
    200: "#e5e5e5",
    300: "#d4d4d4",
    400: "#a3a3a3",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0a0a0a",
  },
} as const;

export type AppCategory = keyof Omit<typeof colors, "neutral">;

// ---------------------------------------------------------------------------
// Typography (Inter font family)
// ---------------------------------------------------------------------------

export const typography = {
  heading: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    lineHeight: 34,
  },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 24,
  },
  caption: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    lineHeight: 16,
  },
} as const;

// ---------------------------------------------------------------------------
// Spacing scale (4-pt grid)
// ---------------------------------------------------------------------------

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
} as const;

// ---------------------------------------------------------------------------
// Border radius
// ---------------------------------------------------------------------------

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
