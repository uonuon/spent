/**
 * Settings screen — appearance, currency, data, support, about.
 */

import React, { useState, useCallback, useEffect } from "react";
import { View, Text, Pressable, Switch, ScrollView, Alert, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { MotiView } from "moti";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ArrowLeft,
  Moon,
  DollarSign,
  Trash2,
  MessageSquare,
  Bug,
  Star,
  Info,
} from "lucide-react-native";

import { Card, springs, staggerDelay, lightTap, mediumTap, warning } from "../src/lib/design-system";
import { CurrencySheet } from "../src/components/CurrencyPicker";
import {
  getSelectedCurrency,
  setSelectedCurrency,
  type Currency,
} from "../src/lib/currencies";
import { useTheme } from "../src/lib/theme-context";

// ---------------------------------------------------------------------------
// Setting row component
// ---------------------------------------------------------------------------

interface SettingRowProps {
  icon: React.ElementType;
  label: string;
  onPress?: () => void;
  right?: React.ReactNode;
  destructive?: boolean;
  colors: ReturnType<typeof useTheme>["colors"];
}

function SettingRow({ icon: Icon, label, onPress, right, destructive, colors }: SettingRowProps) {
  return (
    <Pressable
      onPress={() => {
        lightTap();
        onPress?.();
      }}
      className="flex-row items-center justify-between py-3"
    >
      <View className="flex-row items-center flex-1">
        <View
          style={{ backgroundColor: destructive ? "#fef2f2" : colors.surface }}
          className="h-10 w-10 items-center justify-center rounded-xl"
        >
          <Icon
            size={20}
            color={destructive ? "#ef4444" : "#16a34a"}
            strokeWidth={2}
          />
        </View>
        <Text
          style={{ color: destructive ? "#ef4444" : colors.text }}
          className="font-inter-medium ml-3 text-lg"
        >
          {label}
        </Text>
      </View>
      {right ? (
        right
      ) : onPress ? (
        <ArrowLeft
          size={16}
          color={colors.textMuted}
          style={{ transform: [{ rotate: "180deg" }] }}
        />
      ) : null}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Section title
// ---------------------------------------------------------------------------

function SectionTitle({ title, colors }: { title: string; colors: ReturnType<typeof useTheme>["colors"] }) {
  return (
    <Text
      style={{ color: colors.textMuted }}
      className="font-inter-semibold mb-2 ml-1 text-sm uppercase tracking-wider"
    >
      {title}
    </Text>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function SettingsScreen() {
  const { mode, toggle, colors } = useTheme();
  const [currency, setCurrency] = useState<Currency>({ code: "USD", symbol: "$", name: "US Dollar" });
  const [currencySheetOpen, setCurrencySheetOpen] = useState(false);

  // Load currency on mount
  useEffect(() => {
    getSelectedCurrency().then(setCurrency);
  }, []);

  // Change currency
  const handleCurrencyChange = useCallback(async (cur: Currency) => {
    setCurrency(cur);
    await setSelectedCurrency(cur);
  }, []);

  // Clear all data
  const handleClearData = useCallback(() => {
    warning();
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your expenses and settings. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Everything",
          style: "destructive",
          onPress: async () => {
            mediumTap();
            await AsyncStorage.clear();
            Alert.alert("Done", "All data has been cleared.");
          },
        },
      ]
    );
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 48, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with back button */}
        <MotiView
          from={{ opacity: 0, translateY: -8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={springs.gentle}
          className="mb-6 flex-row items-center"
        >
          <Pressable
            onPress={() => {
              lightTap();
              router.back();
            }}
            hitSlop={12}
            className="mr-3 h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.cardBg }}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <Text
            style={{ color: colors.text }}
            className="font-inter-bold text-3xl"
          >
            Settings
          </Text>
        </MotiView>

        {/* Appearance */}
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={springs.gentle}
          delay={staggerDelay(0)}
        >
          <SectionTitle title="Appearance" colors={colors} />
          <View
            style={{
              backgroundColor: colors.cardBg,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
            className="rounded-2xl px-4 py-3 mb-5"
          >
            <SettingRow
              icon={Moon}
              label="Dark Mode"
              colors={colors}
              right={
                <Switch
                  value={mode === "dark"}
                  onValueChange={() => {
                    lightTap();
                    toggle();
                  }}
                  trackColor={{ false: "#d4d4d4", true: "#16a34a" }}
                  thumbColor="#ffffff"
                />
              }
            />
          </View>
        </MotiView>

        {/* Currency */}
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={springs.gentle}
          delay={staggerDelay(1)}
        >
          <SectionTitle title="Currency" colors={colors} />
          <View
            style={{
              backgroundColor: colors.cardBg,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
            className="rounded-2xl px-4 py-3 mb-5"
          >
            <SettingRow
              icon={DollarSign}
              label="Currency"
              colors={colors}
              onPress={() => setCurrencySheetOpen(true)}
              right={
                <View className="flex-row items-center">
                  <Text
                    style={{ color: colors.textSecondary }}
                    className="font-inter-medium mr-2 text-base"
                  >
                    {currency.symbol} {currency.code}
                  </Text>
                  <ArrowLeft
                    size={16}
                    color={colors.textMuted}
                    style={{ transform: [{ rotate: "180deg" }] }}
                  />
                </View>
              }
            />
          </View>
        </MotiView>

        {/* Data */}
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={springs.gentle}
          delay={staggerDelay(2)}
        >
          <SectionTitle title="Data" colors={colors} />
          <View
            style={{
              backgroundColor: colors.cardBg,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
            className="rounded-2xl px-4 py-3 mb-5"
          >
            <SettingRow
              icon={Trash2}
              label="Clear All Data"
              onPress={handleClearData}
              destructive
              colors={colors}
            />
          </View>
        </MotiView>

        {/* Support */}
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={springs.gentle}
          delay={staggerDelay(3)}
        >
          <SectionTitle title="Support" colors={colors} />
          <View
            style={{
              backgroundColor: colors.cardBg,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
            className="rounded-2xl px-4 py-3 mb-5"
          >
            <SettingRow
              icon={MessageSquare}
              label="Request a Feature"
              onPress={() => Linking.openURL("https://dotcraft.app/feature-request")}
              colors={colors}
            />
            <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 52 }} />
            <SettingRow
              icon={Bug}
              label="Report a Bug"
              onPress={() => Linking.openURL("https://dotcraft.app/bug-report")}
              colors={colors}
            />
            <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 52 }} />
            <SettingRow
              icon={Star}
              label="Rate the App"
              onPress={async () => {
                if (await StoreReview.hasAction()) {
                  await StoreReview.requestReview();
                }
              }}
              colors={colors}
            />
          </View>
        </MotiView>

        {/* About */}
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={springs.gentle}
          delay={staggerDelay(4)}
        >
          <SectionTitle title="About" colors={colors} />
          <View
            style={{
              backgroundColor: colors.cardBg,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
            className="rounded-2xl px-4 py-3 mb-5"
          >
            <SettingRow
              icon={Info}
              label="Version"
              colors={colors}
              right={
                <Text
                  style={{ color: colors.textMuted }}
                  className="font-inter-medium text-base"
                >
                  {Constants.expoConfig?.version ?? "1.0.0"}
                </Text>
              }
            />
          </View>

          <View className="items-center mt-4 mb-8">
            <Text
              style={{ color: colors.textMuted }}
              className="font-inter-medium text-base"
            >
              Made with {"\u2764\uFE0F"} by Dotcraft
            </Text>
          </View>
        </MotiView>
      </ScrollView>

      {/* Currency picker sheet */}
      <CurrencySheet
        visible={currencySheetOpen}
        selected={currency}
        onSelect={handleCurrencyChange}
        onClose={() => setCurrencySheetOpen(false)}
      />
    </SafeAreaView>
  );
}
