import React, { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { numberTransitionConfig } from "../animations";

// ---------------------------------------------------------------------------
// Animated text component
// ---------------------------------------------------------------------------

const AnimatedText = Animated.createAnimatedComponent(Text);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface NumberDisplayProps {
  /** The numeric value to display */
  value: number;
  /** Symbol shown before the number (e.g. "$") */
  prefix?: string;
  /** Symbol shown after the number (e.g. "kcal") */
  suffix?: string;
  /** Number of decimal places (default 2) */
  decimals?: number;
  /** Tailwind text color class (default "text-neutral-900") */
  colorClass?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function NumberDisplay({
  value,
  prefix = "",
  suffix = "",
  decimals = 2,
  colorClass = "text-neutral-900",
}: NumberDisplayProps) {
  const animatedValue = useSharedValue(0);
  const [display, setDisplay] = React.useState(formatNumber(0, decimals));

  useEffect(() => {
    animatedValue.value = withTiming(value, {
      duration: numberTransitionConfig.duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, animatedValue]);

  // We use an interval-based approach for broad compatibility —
  // animatedProps with text is tricky in RN.
  useEffect(() => {
    const start = Date.now();
    const from = 0;
    const to = value;
    const duration = numberTransitionConfig.duration;

    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;
      setDisplay(formatNumber(current, decimals));

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }, [value, decimals]);

  return (
    <View className="flex-row items-baseline justify-center">
      {prefix ? (
        <Text className={`font-inter-bold text-3xl ${colorClass} opacity-60`}>
          {prefix}
        </Text>
      ) : null}
      <Text className={`font-inter-bold text-6xl ${colorClass} tabular-nums`}>
        {display}
      </Text>
      {suffix ? (
        <Text className={`font-inter-medium ml-1 text-lg ${colorClass} opacity-60`}>
          {suffix}
        </Text>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatNumber(n: number, decimals: number): string {
  return n.toFixed(decimals);
}
