import React, { useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import { MotiView } from "moti";
import type { LucideIcon } from "lucide-react-native";
import { mediumTap } from "../haptics";
import { springs } from "../animations";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ActionButtonProps {
  /** Label shown below the icon */
  label: string;
  /** Lucide icon component */
  icon: LucideIcon;
  onPress?: () => void;
  /** Size of the circular button (default 72) */
  size?: number;
  /** Background color class (default "bg-money-600") */
  bgClass?: string;
  /** Override label color */
  labelColor?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ActionButton({
  label,
  icon: Icon,
  onPress,
  size = 72,
  bgClass = "bg-money-600",
  labelColor,
}: ActionButtonProps) {
  const [pressed, setPressed] = React.useState(false);

  const handlePressIn = useCallback(() => {
    setPressed(true);
    mediumTap();
  }, []);

  const handlePressOut = useCallback(() => {
    setPressed(false);
  }, []);

  return (
    <View className="items-center">
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <MotiView
          from={{ scale: 0.8, opacity: 0 }}
          animate={{
            scale: pressed ? 0.9 : 1,
            opacity: 1,
          }}
          transition={springs.bouncy}
          className={`items-center justify-center rounded-full ${bgClass}`}
          style={{ width: size, height: size }}
        >
          <Icon size={size * 0.38} color="#ffffff" strokeWidth={2.5} />
        </MotiView>
      </Pressable>
      <Text
        style={labelColor ? { color: labelColor } : undefined}
        className={`font-inter-medium mt-2 text-base ${labelColor ? "" : "text-neutral-500"}`}
      >
        {label}
      </Text>
    </View>
  );
}
