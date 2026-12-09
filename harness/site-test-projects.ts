import { devices } from "@playwright/test";
import type { ChangeKind } from "./classify-change.ts";
import type { Environment } from "./required-environment.ts";

type Screen = { name: string; settings: (typeof devices)[string]; phone: boolean };

function phone(width: number, height: number): Screen {
  return { name: `phone ${width}`, settings: { ...devices["Pixel 7"], viewport: { width, height } }, phone: true };
}

function tablet(name: string, width: number, height: number): Screen {
  return {
    name,
    settings: { ...devices["iPad Mini"], defaultBrowserType: "chromium", viewport: { width, height } },
    phone: false,
  };
}

const desktop: Screen = { name: "desktop", settings: devices["Desktop Chrome"], phone: false };
const phone320 = phone(320, 568);
const phone390 = phone(390, 844);
const tabletPortrait = tablet("tablet portrait", 768, 1024);
const tabletLandscape = tablet("tablet landscape", 1024, 768);

const screensByChangeKind: Record<ChangeKind, Screen[]> = {
  "Developer change": [desktop, phone320, phone390, tabletPortrait, tabletLandscape],
  "Content change": [desktop, phone320],
};

const widthIndependentSpecs = [
  "valid-html.spec.ts",
  "other-domains.spec.ts",
  "search-engines.spec.ts",
  "change-preview.spec.ts",
];

export function siteTestChangeKind(environment: Environment): ChangeKind {
  const kind = environment.CHANGE_KIND ?? "Developer change";
  if (kind !== "Content change" && kind !== "Developer change") {
    throw new Error(`CHANGE_KIND is "${kind}", which is neither "Content change" nor "Developer change"`);
  }
  return kind;
}

export function projectsFor(kind: ChangeKind) {
  return screensByChangeKind[kind].map((screen) => ({
    name: screen.name,
    use: { ...screen.settings, phone: screen.phone },
    testIgnore: screen === desktop ? [] : widthIndependentSpecs,
  }));
}
