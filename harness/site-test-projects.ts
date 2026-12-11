import { devices } from "@playwright/test";
import type { ChangeKind } from "./classify-change.ts";
import type { Environment } from "./required-environment.ts";
import { wideFrom } from "./width-breakpoint.ts";

type Settings = (typeof devices)[string];
type Form = "phone" | "tablet" | "desktop";
type Screen<Name extends string = string> = {
  name: Name;
  form: Form;
  viewport: Settings["viewport"];
  hasTouch: boolean;
};
type Engine = { name: string; settings: Record<Form, Settings>; screenNames?: Map<Screen, string> };

function screen<Name extends string>(name: Name, form: Form, width: number, height: number): Screen<Name> {
  return { name, form, viewport: { width, height }, hasTouch: form !== "desktop" };
}

const desktopViewport = devices["Desktop Chrome"].viewport;
const desktop = screen("desktop", "desktop", desktopViewport.width, desktopViewport.height);
const phone320 = screen("phone 320", "phone", 320, 568);
const phone390 = screen("phone 390", "phone", 390, 844);
const tabletPortrait = screen("tablet portrait", "tablet", 768, 1024);
const tabletLandscape = screen("tablet landscape", "tablet", 1024, 768);
const letterPage = screen("Letter page", "desktop", 816, 1056);

const chromium: Engine = {
  name: "Chromium",
  settings: {
    phone: devices["Pixel 7"],
    tablet: devices["Galaxy Tab S9"],
    desktop: devices["Desktop Chrome"],
  },
};

const firefox: Engine = {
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

const webkit: Engine = {
  name: "WebKit",
  settings: {
    phone: devices["iPhone SE"],
    tablet: devices["iPad Mini"],
    desktop: devices["Desktop Safari"],
  },
};

const everyScreen = [desktop, phone320, phone390, tabletPortrait, tabletLandscape];

const widthIndependentSpecs = [
  "valid-html.spec.ts",
  "other-domains.spec.ts",
  "search-engines.spec.ts",
  "change-preview.spec.ts",
];

const widthIndependentSpecsRunAt = { engine: chromium, screen: phone320 };

function runsWidthIndependentSpecs(engine: Engine, screen: Screen): boolean {
  return engine === widthIndependentSpecsRunAt.engine && screen === widthIndependentSpecsRunAt.screen;
}

const noJavaScriptSpec = "no-javascript.spec.ts";
const printSpec = "print.spec.ts";

function screenSettings(engine: Engine, screen: Screen): Settings {
  return { ...engine.settings[screen.form], viewport: screen.viewport, hasTouch: screen.hasTouch };
}

function screenUse(engine: Engine, screen: Screen) {
  return { ...screenSettings(engine, screen), wide: screen.viewport.width >= wideFrom };
}

export const visualChangeScreens = {
  engine: chromium.name,
  screens: [phone320, desktop].map((screen) => ({ name: screen.name, settings: screenSettings(chromium, screen) })),
};

export type VisualChangeScreenName = (typeof visualChangeScreens.screens)[number]["name"];

type Project = {
  name: string;
  use: ReturnType<typeof screenUse> & { javaScriptEnabled?: boolean };
  testMatch?: string[];
  testIgnore: string[];
};

function screenProject(engine: Engine, screen: Screen): Project {
  return {
    name: `${engine.name} ${engine.screenNames?.get(screen) ?? screen.name}`,
    use: screenUse(engine, screen),
    testIgnore: [
      noJavaScriptSpec,
      printSpec,
      ...(runsWidthIndependentSpecs(engine, screen) ? [] : widthIndependentSpecs),
    ],
  };
}

function noJavaScriptProject(screen: Screen): Project {
  return {
    name: `Chromium ${screen.name} without JavaScript`,
    use: { ...screenUse(chromium, screen), javaScriptEnabled: false },
    testMatch: [noJavaScriptSpec],
    testIgnore: [],
  };
}

const noJavaScriptProjects = [noJavaScriptProject(phone320), noJavaScriptProject(desktop)];

const printProject: Project = {
  name: "Chromium Letter page in print",
  use: screenUse(chromium, letterPage),
  testMatch: [printSpec],
  testIgnore: [],
};

const projectsByRun = {
  "Developer change": [
    screenProject(chromium, desktop),
    screenProject(chromium, phone320),
    screenProject(chromium, phone390),
    screenProject(chromium, tabletPortrait),
    screenProject(chromium, tabletLandscape),
    screenProject(firefox, desktop),
    screenProject(firefox, phone320),
    screenProject(webkit, desktop),
    screenProject(webkit, phone320),
    ...noJavaScriptProjects,
    printProject,
  ],
  "Content change": [screenProject(chromium, desktop), screenProject(chromium, phone320), ...noJavaScriptProjects],
  "Weekly on main": [
    ...[chromium, firefox, webkit].flatMap((engine) => everyScreen.map((screen) => screenProject(engine, screen))),
    ...noJavaScriptProjects,
    printProject,
  ],
} satisfies Record<ChangeKind, Project[]> & Record<string, Project[]>;

export type SiteTestRun = keyof typeof projectsByRun;

const siteTestRuns = Object.keys(projectsByRun);

function isSiteTestRun(run: string): run is SiteTestRun {
  return siteTestRuns.includes(run);
}

const quotedSiteTestRuns = new Intl.ListFormat("en-GB", { type: "disjunction" }).format(
  siteTestRuns.map((run) => `"${run}"`),
);

export function siteTestRun(environment: Environment): SiteTestRun {
  const run = environment.SITE_TEST_RUN ?? "Developer change";
  if (!isSiteTestRun(run)) {
    throw new Error(`SITE_TEST_RUN is "${run}", which isn't ${quotedSiteTestRuns}`);
  }
  return run;
}

export function projectsFor(run: SiteTestRun): Project[] {
  return projectsByRun[run];
}
