import type { ChangeKind } from "./classify-change.ts";
import {
  chromium,
  desktop,
  desktopAt200PercentZoom,
  everyEngine,
  firefox,
  firefoxNarrow320,
  letterPage,
  phone320,
  phone390,
  screenSettings,
  tabletLandscape,
  tabletPortrait,
  webkit,
  type Engine,
  type Screen,
} from "./site-test-screens.ts";
import { wideFrom } from "./width-breakpoint.ts";

const widthIndependentSpecs = [
  "valid-html.spec.ts",
  "other-domains.spec.ts",
  "search-engines.spec.ts",
  "change-preview.spec.ts",
  "screenshot-page.spec.ts",
  "share-cards.spec.ts",
  "ratchets.spec.ts",
  "forced-states.spec.ts",
  "color-blindness-pictures.spec.ts",
  "color-pair-details.spec.ts",
  "links-in-text.spec.ts",
  "controls-and-graphics.spec.ts",
  "band-looks.spec.ts",
];

const widthIndependentSpecsRunAt = { engine: chromium, screen: phone320 };

function runsWidthIndependentSpecs(engine: Engine, screen: Screen): boolean {
  return engine === widthIndependentSpecsRunAt.engine && screen === widthIndependentSpecsRunAt.screen;
}

// Compares another engine's Color blindness failures with Chromium's, so it runs only where every engine runs.
const engineDifferencesSpec = "color-blindness-engine-differences.spec.ts";

const noJavaScriptSpec = "no-javascript.spec.ts";
const printSpec = "print.spec.ts";
const zoomSpec = "zoom.spec.ts";
const accessibilityTreeSpec = "accessibility-tree.spec.ts";
const accessibilityTreeScreens: Screen[] = [phone320, desktop];

function takesAccessibilityTrees(engine: Engine, screen: Screen): boolean {
  return engine === chromium && accessibilityTreeScreens.includes(screen);
}

function screenUse(engine: Engine, screen: Screen) {
  return { ...screenSettings(engine, screen), wide: screen.viewport.width >= wideFrom };
}

type Project = {
  name: string;
  use: ReturnType<typeof screenUse> & { javaScriptEnabled?: boolean; deviceScaleFactor?: number };
  testMatch?: string[];
  testIgnore: string[];
};

function screenProject(engine: Engine, screen: Screen): Project {
  return {
    name: `${engine.name} ${screen.name}`,
    use: screenUse(engine, screen),
    testIgnore: [
      engineDifferencesSpec,
      noJavaScriptSpec,
      printSpec,
      zoomSpec,
      ...(takesAccessibilityTrees(engine, screen) ? [] : [accessibilityTreeSpec]),
      ...(runsWidthIndependentSpecs(engine, screen) ? [] : widthIndependentSpecs),
    ],
  };
}

function weeklyScreenProject(engine: Engine, screen: Screen): Project {
  const project = screenProject(engine, screen);
  if (engine === chromium) return project;
  return { ...project, testIgnore: project.testIgnore.filter((spec) => spec !== engineDifferencesSpec) };
}

function noJavaScriptProject(screen: Screen): Project {
  return {
    name: `${chromium.name} ${screen.name} without JavaScript`,
    use: { ...screenUse(chromium, screen), javaScriptEnabled: false },
    testMatch: [noJavaScriptSpec],
    testIgnore: [],
  };
}

const noJavaScriptProjects = [noJavaScriptProject(phone320), noJavaScriptProject(desktop)];

const printProject: Project = {
  name: `${chromium.name} ${letterPage.name} in print`,
  use: screenUse(chromium, letterPage),
  testMatch: [printSpec],
  testIgnore: [],
};

const zoomProject: Project = {
  name: `${chromium.name} ${desktopAt200PercentZoom.name}`,
  use: { ...screenUse(chromium, desktopAt200PercentZoom), deviceScaleFactor: 2 },
  testMatch: [zoomSpec],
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
    screenProject(firefox, firefoxNarrow320),
    screenProject(webkit, desktop),
    screenProject(webkit, phone320),
    ...noJavaScriptProjects,
    printProject,
    zoomProject,
  ],
  "Content change": [
    screenProject(chromium, desktop),
    screenProject(chromium, phone320),
    ...noJavaScriptProjects,
    zoomProject,
  ],
  "Weekly on main": [
    ...everyEngine.flatMap((engine) => engine.screens.map((screen) => weeklyScreenProject(engine, screen))),
    ...noJavaScriptProjects,
    printProject,
    zoomProject,
  ],
} satisfies Record<ChangeKind, Project[]> & Record<string, Project[]>;

export type SiteTestRun = keyof typeof projectsByRun;

export const siteTestRuns = Object.keys(projectsByRun);

export function projectsFor(run: SiteTestRun): Project[] {
  return projectsByRun[run];
}

export function browsersFor(run: SiteTestRun): string[] {
  return [...new Set(projectsFor(run).map(({ use }) => use.defaultBrowserType))];
}
