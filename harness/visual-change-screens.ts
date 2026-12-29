import { chromium, desktop, phone320, screenSettings } from "./site-test-screens.ts";

export const visualChangeScreens = {
  engine: chromium.name,
  screens: [phone320, desktop].map((screen) => ({ name: screen.name, settings: screenSettings(chromium, screen) })),
};

export type VisualChangeScreenName = (typeof visualChangeScreens.screens)[number]["name"];
