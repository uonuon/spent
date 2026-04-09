/**
 * Bottom sheet for adding an expense.
 *
 * Shows a big dollar amount display + custom numpad.
 * Quick labels let the user tag what they spent on.
 */

import React, { useState, useCallback } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { MotiView } from "moti";
import { X } from "lucide-react-native";
import { springs } from "../lib/design-system/animations";
import { lightTap, success } from "../lib/design-system/haptics";
import { useTheme } from "../lib/theme-context";
import { Numpad } from "./Numpad";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AddExpenseSheetProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (label: string, amount: number) => void;
  currencySymbol?: string;
}

// ---------------------------------------------------------------------------
// Quick labels
// ---------------------------------------------------------------------------

const QUICK_LABELS = [
  "Coffee",
  "Food",
  "Transport",
  "Groceries",
  "Shopping",
  "Entertainment",
  "Bills",
  "Other",
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AddExpenseSheet({ visible, onClose, onAdd, currencySymbol = "$" }: AddExpenseSheetProps) {
  const { colors, mode } = useTheme();
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("Other");

  const handleSubmit = useCallback(() => {
    const num = parseFloat(amount);
    if (!num || num <= 0) return;
    success();
    onAdd(label, num);
    setAmount("");
    setLabel("Other");
    onClose();
  }, [amount, label, onAdd, onClose]);

  const handleClose = useCallback(() => {
    setAmount("");
    setLabel("Other");
    onClose();
  }, [onClose]);

  if (!visible) return null;

  return (
    <MotiView
      from={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: "timing", duration: 200 }}
      className="absolute inset-0 z-50"
    >
      {/* Backdrop */}
      <Pressable
        onPress={handleClose}
        className="absolute inset-0 bg-black/40"
      />

      {/* Sheet */}
      <MotiView
        from={{ translateY: 600 }}
        animate={{ translateY: 0 }}
        transition={springs.gentle}
        className="absolute bottom-0 left-0 right-0 rounded-t-3xl pb-10 pt-4"
        style={{
          backgroundColor: colors.cardBg,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 16,
          elevation: 10,
        }}
      >
        {/* Handle + close */}
        <View className="mb-2 items-center px-6">
          <View style={{ backgroundColor: mode === "dark" ? colors.surfaceAlt : "#e5e5e5" }} className="h-1 w-10 rounded-full" />
        </View>
        <View className="flex-row justify-end px-6">
          <Pressable onPress={handleClose} hitSlop={12}>
            <X size={24} color={colors.textMuted} />
          </Pressable>
        </View>

        {/* Amount display */}
        <View className="items-center py-6">
          <Text style={{ color: colors.textMuted }} className="font-inter-medium mb-1 text-sm">
            Amount
          </Text>
          <View className="flex-row items-baseline gap-1">
            <Text style={{ color: mode === "dark" ? "#4ade80" : "#15803d", opacity: 0.6 }} className="font-inter-bold text-3xl">
              {currencySymbol}
            </Text>
            <Text style={{ color: colors.text }} className="font-inter-bold text-6xl tabular-nums">
              {amount || "0"}
            </Text>
          </View>
        </View>

        {/* Quick labels */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-6 gap-2 pb-2"
        >
          {QUICK_LABELS.map((l) => (
            <Pressable
              key={l}
              onPress={() => {
                lightTap();
                setLabel(l);
              }}
            >
              <View
                style={label !== l ? { backgroundColor: colors.surface } : undefined}
                className={`rounded-full px-4 py-2 ${label === l ? "bg-money-600" : ""}`}
              >
                <Text
                  style={label !== l ? { color: colors.textSecondary } : undefined}
                  className={`font-inter-medium text-sm ${label === l ? "text-white" : ""}`}
                >
                  {l}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Numpad */}
        <Numpad value={amount} onChange={setAmount} onSubmit={handleSubmit} />
      </MotiView>
    </MotiView>
  );
}
