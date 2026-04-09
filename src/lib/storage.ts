/**
 * Local storage helpers for Daily Spend Log.
 *
 * Expenses are stored per day — keyed by date string (YYYY-MM-DD).
 * When the day changes, the user sees a fresh $0 total.
 */

import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Expense {
  id: string;
  label: string;
  amount: number;
  timestamp: number;
}

interface DayData {
  date: string;
  expenses: Expense[];
}

// ---------------------------------------------------------------------------
// Keys
// ---------------------------------------------------------------------------

function dayKey(date?: Date): string {
  const d = date ?? new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `spend_${yyyy}-${mm}-${dd}`;
}

// ---------------------------------------------------------------------------
// Read
// ---------------------------------------------------------------------------

export async function getTodayData(): Promise<DayData> {
  const key = dayKey();
  const raw = await AsyncStorage.getItem(key);
  if (raw) {
    return JSON.parse(raw) as DayData;
  }
  return { date: key.replace("spend_", ""), expenses: [] };
}

// ---------------------------------------------------------------------------
// Write
// ---------------------------------------------------------------------------

export async function addExpense(label: string, amount: number): Promise<DayData> {
  const data = await getTodayData();
  const expense: Expense = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    amount,
    timestamp: Date.now(),
  };
  data.expenses.unshift(expense);
  await AsyncStorage.setItem(dayKey(), JSON.stringify(data));
  return data;
}

export async function removeExpense(id: string): Promise<DayData> {
  const data = await getTodayData();
  data.expenses = data.expenses.filter((e) => e.id !== id);
  await AsyncStorage.setItem(dayKey(), JSON.stringify(data));
  return data;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function totalFromExpenses(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

// ---------------------------------------------------------------------------
// Widget sync — merge expenses added from iOS widget into AsyncStorage
// ---------------------------------------------------------------------------

const APP_GROUP = "group.app.dotcraft.spent";
const WIDGET_EXPENSES_KEY = "widget_expenses_json";

export async function syncWidgetExpenses(): Promise<boolean> {
  if (Platform.OS !== "ios") return false;

  try {
    const SharedGroupPreferences = (await import("react-native-shared-group-preferences")).default;

    let raw: string | null = null;
    try {
      raw = await SharedGroupPreferences.getItem(WIDGET_EXPENSES_KEY, APP_GROUP);
    } catch {
      // Key doesn't exist yet — no widget expenses to sync
      return false;
    }

    if (!raw || raw === "[]") return false;

    const widgetExpenses: Expense[] = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(widgetExpenses) || !widgetExpenses.length) return false;

    // Merge into today's data
    const data = await getTodayData();
    const existingIds = new Set(data.expenses.map((e) => e.id));

    let added = 0;
    for (const expense of widgetExpenses) {
      if (!existingIds.has(expense.id)) {
        data.expenses.unshift(expense);
        added++;
      }
    }

    if (added > 0) {
      await AsyncStorage.setItem(dayKey(), JSON.stringify(data));
    }

    // Clear widget expenses after syncing
    await SharedGroupPreferences.setItem(WIDGET_EXPENSES_KEY, "[]", APP_GROUP);

    // Also update the widget total to match the new AsyncStorage total
    const newTotal = totalFromExpenses(data.expenses);
    await SharedGroupPreferences.setItem("widget_spend_amount", newTotal.toFixed(2), APP_GROUP);

    return added > 0;
  } catch (e) {
    console.warn("[syncWidgetExpenses] error:", e);
    return false;
  }
}
