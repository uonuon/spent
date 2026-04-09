/**
 * A single expense row with delete button.
 */

import React, { useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import { MotiView } from "moti";
import {
  Coffee,
  UtensilsCrossed,
  Bus,
  ShoppingBag,
  ShoppingCart,
  Clapperboard,
  Receipt,
  CircleDot,
  Trash2,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { staggerDelay, springs } from "../lib/design-system/animations";
import { warning } from "../lib/design-system/haptics";
import { useTheme } from "../lib/theme-context";
import type { Expense } from "../lib/storage";

// ---------------------------------------------------------------------------
// Icon mapping
// ---------------------------------------------------------------------------

const ICON_MAP: Record<string, LucideIcon> = {
  Coffee,
  Food: UtensilsCrossed,
  Transport: Bus,
  Groceries: ShoppingCart,
  Shopping: ShoppingBag,
  Entertainment: Clapperboard,
  Bills: Receipt,
  Other: CircleDot,
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ExpenseRowProps {
  expense: Expense;
  index: number;
  onDelete: (id: string) => void;
  currencySymbol?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ExpenseRow({ expense, index, onDelete, currencySymbol = "$" }: ExpenseRowProps) {
  const { colors, mode } = useTheme();
  const Icon = ICON_MAP[expense.label] ?? CircleDot;

  const handleDelete = useCallback(() => {
    warning();
    onDelete(expense.id);
  }, [expense.id, onDelete]);

  const time = new Date(expense.timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <MotiView
      from={{ opacity: 0, translateX: -20 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={springs.gentle}
      delay={staggerDelay(index, 60)}
    >
      <View className="flex-row items-center justify-between py-3">
        <View className="flex-1 flex-row items-center">
          <View
            style={{ backgroundColor: mode === "dark" ? colors.surface : "#dcfce7" }}
            className="mr-3 h-10 w-10 items-center justify-center rounded-full"
          >
            <Icon size={18} color="#16a34a" strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text style={{ color: colors.text }} className="font-inter-medium text-base">
              {expense.label}
            </Text>
            <Text style={{ color: colors.textMuted }} className="font-inter text-xs">
              {time}
            </Text>
          </View>
        </View>

        <Text style={{ color: colors.text }} className="font-inter-bold mr-3 text-base">
          {currencySymbol}{expense.amount.toFixed(2)}
        </Text>

        <Pressable onPress={handleDelete} hitSlop={8}>
          <View
            style={{ backgroundColor: mode === "dark" ? colors.surface : "#f5f5f5" }}
            className="h-8 w-8 items-center justify-center rounded-full"
          >
            <Trash2 size={14} color={colors.textMuted} strokeWidth={2} />
          </View>
        </Pressable>
      </View>
    </MotiView>
  );
}
