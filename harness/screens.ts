import { devices } from "@playwright/test";

export const screens = { desktop: devices["Desktop Chrome"], mobile: devices["Pixel 7"] };

export type ScreenWidth = keyof typeof screens;

export const screenWidths = Object.keys(screens) as ScreenWidth[];
