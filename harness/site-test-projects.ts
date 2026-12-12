import type { ChangeKind } from "./classify-change.ts";
import {
  chromium,
  desktop,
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
];

const widthIndependentSpecsRunAt = { engine: chromium, screen: phone320 };

function runsWidthIndependentSpecs(engine: Engine, screen: Screen): boolean {
  return engine === widthIndependentSpecsRunAt.engine && screen === widthIndependentSpecsRunAt.screen;
}

const noJavaScriptSpec = "no-javascript.spec.ts";
const printSpec = "print.spec.ts";

function screenUse(engine: Engine, screen: Screen) {
  return { ...screenSettings(engine, screen), wide: screen.viewport.width >= wideFrom };
}

type Project = {
  name: string;
  use: ReturnType<typeof screenUse> & { javaScriptEnabled?: boolean };
  testMatch?: string[];
  testIgnore: string[];
};

function screenProject(engine: Engine, screen: Screen): Project {
  return {
    name: `${engine.name} ${screen.name}`,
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
  ],
  "Content change": [screenProject(chromium, desktop), screenProject(chromium, phone320), ...noJavaScriptProjects],
  "Weekly on main": [
    ...everyEngine.flatMap((engine) => engine.screens.map((screen) => screenProject(engine, screen))),
    ...noJavaScriptProjects,
    printProject,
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
