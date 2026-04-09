/**
 * Daily Spend Log — Spent App
 *
 * One screen. Tap to add. Big number. Resets daily.
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { View, Text, Pressable, ScrollView, RefreshControl, AppState, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { Plus, Settings } from "lucide-react-native";
import { router, useFocusEffect } from "expo-router";
import * as Linking from "expo-linking";

import {
  Header,
  NumberDisplay,
  Card,
  ActionButton,
  springs,
  lightTap,
} from "../src/lib/design-system";
import { useTheme } from "../src/lib/theme-context";

import {
  getTodayData,
  addExpense,
  removeExpense,
  totalFromExpenses,
  syncWidgetExpenses,
  type Expense,
} from "../src/lib/storage";

import { AddExpenseSheet } from "../src/components/AddExpenseSheet";
import { ExpenseRow } from "../src/components/ExpenseRow";
import {
  getSelectedCurrency,
  type Currency,
} from "../src/lib/currencies";
import { updateSpendWidget } from "../src/widgets/updateWidget";


// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayFormatted(): string {
  const d = new Date();
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function DailySpendScreen() {
  const { colors, mode } = useTheme();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currency, setCurrency] = useState<Currency>({ code: "USD", symbol: "$", name: "US Dollar" });

  // Load today's data + currency, syncing widget expenses first
  const loadData = useCallback(async () => {
    // Always sync widget expenses before reading data
    if (Platform.OS === "ios") {
      await syncWidgetExpenses();
    }
    const [data, cur] = await Promise.all([getTodayData(), getSelectedCurrency()]);
    const newTotal = totalFromExpenses(data.expenses);
    setExpenses(data.expenses);
    setTotal(newTotal);
    setCurrency(cur);
    updateSpendWidget(newTotal.toFixed(2), cur.symbol);
  }, []);

  // Reload data when returning to this screen (from settings, or from background)
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle deep link: spent://add opens the expense sheet
  useEffect(() => {
    function handleURL(event: { url: string }) {
      if (event.url.includes("://add")) {
        setSheetOpen(true);
      }
    }
    // Check if app was opened via deep link
    Linking.getInitialURL().then((url) => {
      if (url?.includes("://add")) {
        setSheetOpen(true);
      }
    });
    // Listen for deep links while app is running
    const sub = Linking.addEventListener("url", handleURL);
    return () => sub.remove();
  }, []);

  // Re-sync when app returns to foreground
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") loadData();
    });
    return () => sub.remove();
  }, [loadData]);

  // Pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Add expense
  const handleAdd = useCallback(async (label: string, amount: number) => {
    const data = await addExpense(label, amount);
    const newTotal = totalFromExpenses(data.expenses);
    setExpenses(data.expenses);
    setTotal(newTotal);
    updateSpendWidget(newTotal.toFixed(2), currency.symbol);
  }, [currency.symbol]);

  // Delete expense
  const handleDelete = useCallback(async (id: string) => {
    const data = await removeExpense(id);
    const newTotal = totalFromExpenses(data.expenses);
    setExpenses(data.expenses);
    setTotal(newTotal);
    updateSpendWidget(newTotal.toFixed(2), currency.symbol);
  }, [currency.symbol]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 48, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header row with settings */}
        <View className="flex-row items-start justify-between">
          <Header title="Daily Spend" subtitle={todayFormatted()} titleColor={colors.text} subtitleColor={colors.textMuted} />
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => {
                lightTap();
                router.push("/settings");
              }}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: colors.cardBg,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.06,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <Settings size={18} color="#15803d" strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {/* Big number */}
        <View className="my-8 items-center">
          <NumberDisplay
            value={total}
            prefix={currency.symbol}
            decimals={2}
            colorClass={mode === "dark" ? "text-green-400" : "text-money-800"}
          />
          <Text style={{ color: mode === "dark" ? "#4ade80" : "#16a34a" }} className="font-inter-medium mt-2 text-base">
            spent today
          </Text>
        </View>

        {/* Add button */}
        <View className="mb-8 items-center">
          <ActionButton
            label="Add Expense"
            icon={Plus}
            onPress={() => setSheetOpen(true)}
            size={80}
            bgClass="bg-money-600"
            labelColor={colors.textMuted}
          />
        </View>

        {/* Expenses list */}
        {expenses.length > 0 ? (
          <View
            style={{
              backgroundColor: colors.cardBg,
              borderRadius: 16,
              padding: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <Text style={{ color: colors.textSecondary }} className="font-inter-semibold mb-2 text-base">
              Today's Expenses
            </Text>
            {expenses.map((expense, i) => (
              <View
                key={expense.id}
                style={i < expenses.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.border } : undefined}
              >
                <ExpenseRow
                  expense={expense}
                  index={i}
                  onDelete={handleDelete}
                  currencySymbol={currency.symbol}
                />
              </View>
            ))}

            {/* Total bar */}
            <View style={{ borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 12 }} className="flex-row items-center justify-between">
              <Text style={{ color: colors.textMuted }} className="font-inter-medium text-base">
                {expenses.length} expense{expenses.length !== 1 ? "s" : ""}
              </Text>
              <Text className="font-inter-bold text-lg text-money-700">
                {currency.symbol}{total.toFixed(2)}
              </Text>
            </View>
          </View>
        ) : (
          <MotiView
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={springs.gentle}
            className="items-center py-12"
          >
            <Text className="font-inter-bold mb-2 text-5xl">{"\uD83C\uDF89"}</Text>
            <Text style={{ color: mode === "dark" ? "#4ade80" : "#15803d" }} className="font-inter-semibold text-lg">
              No spending yet!
            </Text>
            <Text style={{ color: colors.textMuted }} className="font-inter-medium mt-1 text-sm">
              Tap the button above to log an expense
            </Text>
          </MotiView>
        )}
      </ScrollView>

      {/* Add expense sheet */}
      <AddExpenseSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdd={handleAdd}
        currencySymbol={currency.symbol}
      />

    </SafeAreaView>
  );
}
