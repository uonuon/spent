import React from "react";
import { Text } from "react-native";
import { MotiView } from "moti";
import { springs } from "../animations";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface HeaderProps {
  /** Main title — the app name */
  title: string;
  /** Optional subtitle (e.g. today's date) */
  subtitle?: string;
  /** Override title color */
  titleColor?: string;
  /** Override subtitle color */
  subtitleColor?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Header({ title, subtitle, titleColor, subtitleColor }: HeaderProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: -8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={springs.gentle}
      className="mb-6"
    >
      <Text
        style={titleColor ? { color: titleColor } : undefined}
        className={`font-inter-bold text-3xl ${titleColor ? "" : "text-neutral-900"}`}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={subtitleColor ? { color: subtitleColor } : undefined}
          className={`font-inter-medium mt-1 text-sm ${subtitleColor ? "" : "text-neutral-400"}`}
        >
          {subtitle}
        </Text>
      ) : null}
    </MotiView>
  );
}
