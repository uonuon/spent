/**
 * App entry point.
 *
 * Registers the Android widget task handler before Expo Router boots.
 * This file is referenced as "main" in package.json.
 */

import { registerWidgetTaskHandler } from "react-native-android-widget";
import { widgetTaskHandler } from "./src/widgets/widget-task-handler";

registerWidgetTaskHandler(widgetTaskHandler);

// Expo Router entry
import "expo-router/entry";
