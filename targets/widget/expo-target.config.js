/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: "widget",
  icon: "../../assets/icon.png",
  deploymentTarget: "17.0",
  colors: {
    $accent: "#16a34a",
    $widgetBackground: "#f0fdf4",
  },
  entitlements: {
    "com.apple.security.application-groups": [
      "group.app.dotcraft.spent",
    ],
  },
};
