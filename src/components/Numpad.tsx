/**
 * Custom numpad for entering dollar amounts.
 *
 * Big, beautiful buttons with haptic feedback. No system keyboard needed.
 */

import React, { useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import { MotiView } from "moti";
import { Delete } from "lucide-react-native";
import { lightTap, mediumTap } from "../lib/design-system/haptics";
import { springs } from "../lib/design-system/animations";
import { useTheme } from "../lib/theme-context";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface NumpadProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

// ---------------------------------------------------------------------------
// Key data
// ---------------------------------------------------------------------------

const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "del"],
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Numpad({ value, onChange, onSubmit }: NumpadProps) {
  const { colors, mode } = useTheme();

  const handlePress = useCallback(
    (key: string) => {
      if (key === "del") {
        mediumTap();
        onChange(value.slice(0, -1));
        return;
      }

      lightTap();

      // Prevent multiple dots
      if (key === "." && value.includes(".")) return;

      // Limit to 2 decimal places
      const dotIndex = value.indexOf(".");
      if (dotIndex !== -1 && value.length - dotIndex > 2) return;

      // Limit total length
      if (value.length >= 8) return;

      onChange(value + key);
    },
    [value, onChange]
  );

  return (
    <View className="mt-4">
      {KEYS.map((row, rowIndex) => (
        <View key={rowIndex} className="mb-3 flex-row justify-center gap-3">
          {row.map((key) => (
            <NumpadKey
              key={key}
              label={key}
              onPress={() => handlePress(key)}
            />
          ))}
        </View>
      ))}

      {/* Submit button */}
      <Pressable onPress={onSubmit} className="mt-2 px-6">
        <MotiView
          from={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={springs.gentle}
          className="items-center rounded-2xl bg-money-600 py-4"
        >
          <Text className="font-inter-bold text-lg text-white">
            Add Expense
          </Text>
        </MotiView>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Single key
// ---------------------------------------------------------------------------

function NumpadKey({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors, mode } = useTheme();
  const [pressed, setPressed] = React.useState(false);

  const keyBg = mode === "dark" ? colors.surface : "#ffffff";
  const keyBgPressed = mode === "dark" ? colors.surfaceAlt : "#dcfce7";

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      className="h-16 w-28 items-center justify-center"
    >
      <MotiView
        animate={{
          scale: pressed ? 0.9 : 1,
          backgroundColor: pressed ? keyBgPressed : keyBg,
        }}
        transition={springs.stiff}
        className="h-16 w-28 items-center justify-center rounded-2xl"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: mode === "dark" ? 0.2 : 0.04,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        {label === "del" ? (
          <Delete size={24} color={colors.textSecondary} strokeWidth={2} />
        ) : (
          <Text style={{ color: colors.text }} className="font-inter-semibold text-2xl">
            {label}
          </Text>
        )}
      </MotiView>
    </Pressable>
  );
}
