import { devices } from "@playwright/test";

export type DeviceSettings = (typeof devices)[string];
type DeviceKind = "phone" | "tablet" | "desktop";
export type Screen<Name extends string = string> = {
  name: Name;
  kind: DeviceKind;
  viewport: DeviceSettings["viewport"];
  hasTouch: boolean;
};
export type Engine = { name: string; settings: Record<DeviceKind, DeviceSettings>; screens: Screen[] };

function screen<Name extends string>(name: Name, kind: DeviceKind, width: number, height: number): Screen<Name> {
  return { name, kind, viewport: { width, height }, hasTouch: kind !== "desktop" };
}

function renamed<Name extends string>(name: Name, { kind, viewport, hasTouch }: Screen): Screen<Name> {
  return { name, kind, viewport, hasTouch };
}

const desktopViewport = devices["Desktop Chrome"].viewport;
export const desktop = screen("desktop", "desktop", desktopViewport.width, desktopViewport.height);
export const phone320 = screen("phone 320", "phone", 320, 568);
export const phone390 = screen("phone 390", "phone", 390, 844);
export const desktopAt200PercentZoom = screen(
  "desktop at 200% zoom",
  "desktop",
  desktopViewport.width / 2,
  desktopViewport.height / 2,
);
export const tabletPortrait = screen("tablet portrait", "tablet", 768, 1024);
export const tabletLandscape = screen("tablet landscape", "tablet", 1024, 768);
export const firefoxNarrow320 = renamed("narrow 320", phone320);
export const firefoxNarrow390 = renamed("narrow 390", phone390);
export const letterPage = screen("Letter page", "desktop", 816, 1056);

export const chromium: Engine = {
  name: "Chromium",
  settings: {
    phone: devices["Pixel 7"],
    tablet: devices["Galaxy Tab S9"],
    desktop: devices["Desktop Chrome"],
  },
  screens: [desktop, phone320, phone390, tabletPortrait, tabletLandscape],
};

export const firefox: Engine = {
  name: "Firefox",
  settings: {
    phone: devices["Desktop Firefox"],
    tablet: devices["Desktop Firefox"],
    desktop: devices["Desktop Firefox"],
  },
  screens: [desktop, firefoxNarrow320, firefoxNarrow390, tabletPortrait, tabletLandscape],
};

export const webkit: Engine = {
  name: "WebKit",
  settings: {
    phone: devices["iPhone SE"],
    tablet: devices["iPad Mini"],
    desktop: devices["Desktop Safari"],
  },
  screens: [desktop, phone320, phone390, tabletPortrait, tabletLandscape],
};

export const everyEngine = [chromium, firefox, webkit];

export function screenSettings(engine: Engine, screen: Screen): DeviceSettings {
  return { ...engine.settings[screen.kind], viewport: screen.viewport, hasTouch: screen.hasTouch };
}
