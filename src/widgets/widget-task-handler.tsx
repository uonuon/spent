"use no memo";

/**
 * Android widget task handler.
 *
 * Called by the system when a widget needs to render/update.
 * Reads cached spend data from AsyncStorage and renders the widget.
 */

import React from "react";
import type { WidgetTaskHandlerProps } from "react-native-android-widget";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SpendTodayAndroidWidget } from "./SpendTodayAndroidWidget";

const nameToWidget: Record<string, React.FC<any>> = {
  SpendToday: SpendTodayAndroidWidget,
};

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;
  const Widget = nameToWidget[widgetInfo.widgetName];

  if (!Widget) return;

  // Read cached data
  const amount = (await AsyncStorage.getItem("widget_spend_amount")) ?? "0.00";
  const currencySymbol = (await AsyncStorage.getItem("widget_currency_symbol")) ?? "$";
  const themeMode = (await AsyncStorage.getItem("theme_preference")) ?? "light";
  const isDark = themeMode === "dark";

  switch (props.widgetAction) {
    case "WIDGET_ADDED":
    case "WIDGET_UPDATE":
    case "WIDGET_RESIZED":
      props.renderWidget(
        <Widget amount={amount} currencySymbol={currencySymbol} isDark={isDark} />
      );
      break;
    case "WIDGET_DELETED":
      break;
    case "WIDGET_CLICK":
      break;
  }
}
