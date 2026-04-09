"use no memo";

/**
 * Android home screen widget — shows today's spend total.
 *
 * Uses react-native-android-widget primitives (not React Native views).
 * Reusable pattern: swap amount/label for any single-number micro-app.
 */

import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";

interface SpendTodayAndroidWidgetProps {
  amount: string;
  currencySymbol: string;
  isDark?: boolean;
}

export function SpendTodayAndroidWidget({
  amount,
  currencySymbol,
  isDark = false,
}: SpendTodayAndroidWidgetProps) {
  const bg = isDark ? "#171717" : "#f0fdf4";
  const textColor = isDark ? "#fafafa" : "#171717";
  const subtitleColor = isDark ? "#737373" : "#16a34a";

  return (
    <FlexWidget
      style={{
        height: "match_parent",
        width: "match_parent",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: bg,
        borderRadius: 20,
        padding: 16,
      }}
    >
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <TextWidget
          text={currencySymbol}
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: subtitleColor,
          }}
        />
        <TextWidget
          text={amount}
          style={{
            fontSize: 40,
            fontWeight: "bold",
            color: textColor,
          }}
        />
      </FlexWidget>
      <TextWidget
        text="spent today"
        style={{
          fontSize: 14,
          fontWeight: "500",
          color: subtitleColor,
          marginTop: 4,
        }}
      />
    </FlexWidget>
  );
}
