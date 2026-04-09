import React from "react";
import { MotiView } from "moti";
import { springs, staggerDelay } from "../animations";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CardProps {
  children: React.ReactNode;
  /** Index for staggered entry animation (default 0) */
  index?: number;
  className?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Card({ children, index = 0, className = "" }: CardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={springs.gentle}
      delay={staggerDelay(index)}
      className={`rounded-2xl bg-white p-5 shadow-sm shadow-black/5 ${className}`}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      {children}
    </MotiView>
  );
}
