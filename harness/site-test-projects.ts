import { devices } from "@playwright/test";
import type { ChangeKind } from "./classify-change.ts";

type Screen = { name: string; settings: (typeof devices)[string]; phone: boolean };

const desktop: Screen = { name: "desktop", settings: devices["Desktop Chrome"], phone: false };
const pixel7: Screen = { name: "Pixel 7", settings: devices["Pixel 7"], phone: true };

const screensByChangeKind: Record<ChangeKind, Screen[]> = {
  "Developer change": [desktop, pixel7],
  "Content change": [desktop, pixel7],
};

const widthIndependentSpecs = [
  "valid-html.spec.ts",
  "other-domains.spec.ts",
  "search-engines.spec.ts",
  "change-preview.spec.ts",
];

export function projectsFor(kind: ChangeKind) {
  return screensByChangeKind[kind].map((screen) => ({
    name: screen.name,
    use: { ...screen.settings, phone: screen.phone },
    testIgnore: screen === desktop ? [] : widthIndependentSpecs,
  }));
}
