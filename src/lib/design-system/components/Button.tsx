import React, { useCallback } from "react";
import { Pressable, Text } from "react-native";
import { MotiView } from "moti";
import { mediumTap, lightTap } from "../haptics";
import { springs } from "../animations";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Variant styles (NativeWind class names)
// ---------------------------------------------------------------------------

const variantClasses: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: "bg-money-600 active:bg-money-700",
    text: "text-white font-inter-bold",
  },
  secondary: {
    container: "bg-neutral-100 border border-neutral-200",
    text: "text-neutral-800 font-inter-semibold",
  },
  ghost: {
    container: "bg-transparent",
    text: "text-neutral-500 font-inter-medium",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
}: ButtonProps) {
  const [pressed, setPressed] = React.useState(false);

  const handlePressIn = useCallback(() => {
    setPressed(true);
    if (variant === "primary") {
      mediumTap();
    } else {
      lightTap();
    }
  }, [variant]);

  const handlePressOut = useCallback(() => {
    setPressed(false);
  }, []);

  const styles = variantClasses[variant];

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
    >
      <MotiView
        animate={{
          scale: pressed ? 0.96 : 1,
          opacity: disabled ? 0.5 : 1,
        }}
        transition={springs.stiff}
        className={`items-center justify-center rounded-xl px-6 py-4 ${styles.container}`}
      >
        <Text className={`text-base ${styles.text}`}>{label}</Text>
      </MotiView>
    </Pressable>
  );
}
