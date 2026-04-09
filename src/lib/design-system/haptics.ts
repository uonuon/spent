/**
 * Haptic feedback patterns.
 *
 * Thin wrappers around expo-haptics so every micro-app uses
 * consistent tactile feedback.
 */

import * as Haptics from "expo-haptics";

/** Soft tap — selecting an item, minor toggle */
export function lightTap(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** Firm tap — confirming an action, pressing a button */
export function mediumTap(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/** Success — completed a task, saved data */
export function success(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/** Warning — destructive action prompt, limit reached */
export function warning(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}
