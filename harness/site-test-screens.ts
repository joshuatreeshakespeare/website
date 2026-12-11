import { devices } from "@playwright/test";

export type Settings = (typeof devices)[string];
type Form = "phone" | "tablet" | "desktop";
export type Screen<Name extends string = string> = {
  name: Name;
  form: Form;
  viewport: Settings["viewport"];
  hasTouch: boolean;
};
export type Engine = { name: string; settings: Record<Form, Settings>; screenNames?: Map<Screen, string> };

function screen<Name extends string>(name: Name, form: Form, width: number, height: number): Screen<Name> {
  return { name, form, viewport: { width, height }, hasTouch: form !== "desktop" };
}

const desktopViewport = devices["Desktop Chrome"].viewport;
export const desktop = screen("desktop", "desktop", desktopViewport.width, desktopViewport.height);
export const phone320 = screen("phone 320", "phone", 320, 568);
export const phone390 = screen("phone 390", "phone", 390, 844);
export const tabletPortrait = screen("tablet portrait", "tablet", 768, 1024);
export const tabletLandscape = screen("tablet landscape", "tablet", 1024, 768);
export const letterPage = screen("Letter page", "desktop", 816, 1056);

export const everyScreen = [desktop, phone320, phone390, tabletPortrait, tabletLandscape];

export const chromium: Engine = {
  name: "Chromium",
  settings: {
    phone: devices["Pixel 7"],
    tablet: devices["Galaxy Tab S9"],
    desktop: devices["Desktop Chrome"],
  },
};

export const firefox: Engine = {
  name: "Firefox",
  settings: {
    phone: devices["Desktop Firefox"],
    tablet: devices["Desktop Firefox"],
    desktop: devices["Desktop Firefox"],
  },
  screenNames: new Map<Screen, string>([
    [phone320, "narrow 320"],
    [phone390, "narrow 390"],
  ]),
};

export const webkit: Engine = {
  name: "WebKit",
  settings: {
    phone: devices["iPhone SE"],
    tablet: devices["iPad Mini"],
    desktop: devices["Desktop Safari"],
  },
};

export const everyEngine = [chromium, firefox, webkit];

export function screenSettings(engine: Engine, screen: Screen): Settings {
  return { ...engine.settings[screen.form], viewport: screen.viewport, hasTouch: screen.hasTouch };
}
