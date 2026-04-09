/**
 * iOS WidgetKit widget — shows today's spend total.
 *
 * Uses expo-widgets + @expo/ui SwiftUI bridge.
 * The widget reads shared data via App Groups.
 */

// @ts-nocheck — expo-widgets types are still in alpha
import { Text, VStack } from "@expo/ui/swift-ui";
import { font, foregroundStyle, frame } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

type SpendTodayProps = {
  amount: string;
  currencySymbol: string;
};

function SpendTodayWidget(
  props: SpendTodayProps,
  environment: WidgetEnvironment
) {
  "widget";

  const isSmall = environment.widgetFamily === "systemSmall";

  return (
    <VStack spacing={4}>
      <Text
        modifiers={[
          font({ size: isSmall ? 32 : 44, weight: "bold", design: "rounded" }),
        ]}
      >
        {props.currencySymbol}{props.amount}
      </Text>
      <Text
        modifiers={[
          font({ size: 14, weight: "medium" }),
          foregroundStyle("secondaryLabel"),
        ]}
      >
        spent today
      </Text>
    </VStack>
  );
}

export default createWidget("SpendTodayWidget", SpendTodayWidget);
