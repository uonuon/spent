/**
 * Theme context — light/dark mode support.
 *
 * Stores user preference in AsyncStorage, defaults to system preference,
 * and exposes a toggle function + resolved color palette.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ThemeMode = "light" | "dark";

interface ThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  cardBg: string;
}

interface ThemeContextValue {
  mode: ThemeMode;
  toggle: () => void;
  colors: ThemeColors;
}

// ---------------------------------------------------------------------------
// Color palettes
// ---------------------------------------------------------------------------

const lightColors: ThemeColors = {
  bg: "#f0fdf4",
  surface: "#dcfce7",
  surfaceAlt: "#bbf7d0",
  text: "#171717",
  textSecondary: "#525252",
  textMuted: "#a3a3a3",
  border: "#e5e5e5",
  cardBg: "#ffffff",
};

const darkColors: ThemeColors = {
  bg: "#0a0a0a",
  surface: "#262626",
  surfaceAlt: "#404040",
  text: "#fafafa",
  textSecondary: "#d4d4d4",
  textMuted: "#737373",
  border: "#404040",
  cardBg: "#171717",
};

// ---------------------------------------------------------------------------
// Storage key
// ---------------------------------------------------------------------------

const THEME_STORAGE_KEY = "theme_preference";

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [userPreference, setUserPreference] = useState<ThemeMode | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load stored preference on mount
  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((value) => {
      if (value === "light" || value === "dark") {
        setUserPreference(value);
      }
      setLoaded(true);
    });
  }, []);

  // Resolved mode: user preference > system preference > light
  const mode: ThemeMode = userPreference ?? (systemScheme === "dark" ? "dark" : "light");

  const toggle = useCallback(() => {
    const next: ThemeMode = mode === "light" ? "dark" : "light";
    setUserPreference(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next);
  }, [mode]);

  const colors = mode === "dark" ? darkColors : lightColors;

  // Don't render until we've loaded the preference to avoid flash
  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={{ mode, toggle, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
