"use no memo";

/**
 * Update home screen widgets with current spend data.
 *
 * - Android: writes to AsyncStorage + triggers widget refresh
 * - iOS: writes to shared UserDefaults (App Groups) for WidgetKit to read
 *
 * Reusable: other micro-apps can follow this same pattern.
 */

import React from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const APP_GROUP = "group.app.dotcraft.spent";

export async function updateSpendWidget(amount: string, currencySymbol: string): Promise<void> {
  // Always cache to AsyncStorage (Android reads from here)
  await AsyncStorage.setItem("widget_spend_amount", amount);
  await AsyncStorage.setItem("widget_currency_symbol", currencySymbol);

  if (Platform.OS === "android") {
    try {
      const { requestWidgetUpdate } = await import("react-native-android-widget");
      const { SpendTodayAndroidWidget } = await import("./SpendTodayAndroidWidget");
      const themeMode = (await AsyncStorage.getItem("theme_preference")) ?? "light";

      await requestWidgetUpdate({
        widgetName: "SpendToday",
        renderWidget: () => (
          <SpendTodayAndroidWidget
            amount={amount}
            currencySymbol={currencySymbol}
            isDark={themeMode === "dark"}
          />
        ),
      });
    } catch {
      // Widget not installed — silently ignore
    }
  }

  if (Platform.OS === "ios") {
    try {
      // Write to shared UserDefaults so the WidgetKit extension can read it
      const SharedGroupPreferences = (await import("react-native-shared-group-preferences")).default;
      await SharedGroupPreferences.setItem("widget_spend_amount", amount, APP_GROUP);
      await SharedGroupPreferences.setItem("widget_currency_symbol", currencySymbol, APP_GROUP);
    } catch {
      // Package not available or widget not set up — silently ignore
    }
  }
}
