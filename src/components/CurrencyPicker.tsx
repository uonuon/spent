/**
 * Currency picker — trigger button + full-screen bottom sheet.
 */

import React, { useCallback } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { MotiView } from "moti";
import { ChevronDown, Check, X } from "lucide-react-native";
import { springs } from "../lib/design-system/animations";
import { lightTap, success } from "../lib/design-system/haptics";
import { useTheme } from "../lib/theme-context";
import { CURRENCIES, type Currency } from "../lib/currencies";

// ---------------------------------------------------------------------------
// Trigger button (goes in the header)
// ---------------------------------------------------------------------------

interface CurrencyPickerButtonProps {
  selected: Currency;
  onPress: () => void;
}

export function CurrencyPickerButton({ selected, onPress }: CurrencyPickerButtonProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={() => {
        lightTap();
        onPress();
      }}
      className="flex-row items-center rounded-full px-3 py-2"
      style={{
        backgroundColor: colors.cardBg,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      <Text className="font-inter-bold text-sm text-money-700">
        {selected.symbol}
      </Text>
      <Text style={{ color: colors.textMuted }} className="font-inter-medium ml-1 text-sm">
        {selected.code}
      </Text>
      <ChevronDown size={14} color={colors.textMuted} className="ml-1" />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Full-screen bottom sheet (render at screen root)
// ---------------------------------------------------------------------------

interface CurrencySheetProps {
  visible: boolean;
  selected: Currency;
  onSelect: (currency: Currency) => void;
  onClose: () => void;
}

export function CurrencySheet({ visible, selected, onSelect, onClose }: CurrencySheetProps) {
  const { colors, mode } = useTheme();

  const handleSelect = useCallback(
    (currency: Currency) => {
      success();
      onSelect(currency);
      onClose();
    },
    [onSelect, onClose]
  );

  if (!visible) return null;

  return (
    <MotiView
      from={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: "timing", duration: 200 }}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}
    >
      {/* Backdrop */}
      <Pressable
        onPress={onClose}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.4)" }}
      />

      {/* Sheet */}
      <MotiView
        from={{ translateY: 800 }}
        animate={{ translateY: 0 }}
        transition={springs.gentle}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "90%",
          backgroundColor: colors.cardBg,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 16,
          elevation: 10,
        }}
      >
        {/* Handle */}
        <View className="items-center pt-3 pb-1">
          <View style={{ backgroundColor: mode === "dark" ? colors.surfaceAlt : "#e5e5e5" }} className="h-1 w-10 rounded-full" />
        </View>

        {/* Header */}
        <View style={{ borderBottomWidth: 1, borderBottomColor: colors.border }} className="flex-row items-center justify-between px-6 py-4">
          <Text style={{ color: colors.text }} className="font-inter-bold text-xl">
            Select Currency
          </Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <X size={22} color={colors.textMuted} />
          </Pressable>
        </View>

        {/* Currency list */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {CURRENCIES.map((item) => {
            const isSelected = item.code === selected.code;
            return (
              <Pressable
                key={item.code}
                onPress={() => handleSelect(item)}
                style={isSelected ? { backgroundColor: mode === "dark" ? colors.surface : "#f0fdf4" } : undefined}
                className="flex-row items-center justify-between px-6 py-4"
              >
                <View className="flex-row items-center">
                  <View
                    style={{ backgroundColor: mode === "dark" ? colors.surface : "#f5f5f5" }}
                    className="h-10 w-10 items-center justify-center rounded-full"
                  >
                    <Text style={{ color: colors.text }} className="font-inter-bold text-base">
                      {item.symbol}
                    </Text>
                  </View>
                  <View className="ml-3">
                    <Text style={{ color: colors.text }} className="font-inter-semibold text-base">
                      {item.code}
                    </Text>
                    <Text style={{ color: colors.textMuted }} className="font-inter text-sm">
                      {item.name}
                    </Text>
                  </View>
                </View>
                {isSelected && (
                  <Check size={20} color="#16a34a" strokeWidth={2.5} />
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </MotiView>
    </MotiView>
  );
}
