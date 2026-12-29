import type { IntendedChangesMatch, MarkedVisualChange } from "./intended-changes.ts";
import type { PageKind } from "./page-pairs.ts";
import type { VisualChangeScreenName } from "./visual-change-screens.ts";

type PageOnBothSites = {
  page: string;
  screen: VisualChangeScreenName;
  kind: Extract<PageKind, "on both sites">;
  changedPixels: number;
  totalPixels: number;
};

type PageOnOneSite = { page: string; screen: VisualChangeScreenName; kind: Exclude<PageKind, "on both sites"> };

export type PageComparison = PageOnBothSites | PageOnOneSite;

export type MainSite = "built" | "nothing to build";

export type ScreensShot = { engine: string; screens: VisualChangeScreenName[] };

export type VisualComparison = IntendedChangesMatch & { mainSite: MainSite; screensShot: ScreensShot };

const howToFix =
  "A Visual change on a page the pull request doesn't list under Intended changes fails the checks. If it's meant, add the page there; if not, fix the change.";

function sizeOfChange(page: PageComparison): string {
  if (page.kind !== "on both sites") {
    return page.kind;
  }
  const percent = Math.round((page.changedPixels / page.totalPixels) * 1000) / 10;
  const share = percent === 0 ? "under 0.1%" : `${percent}%`;
  return `${share} of the page (${page.changedPixels} pixels)`;
}

function rowOf(change: MarkedVisualChange): string {
  const intended = change.intended ? "yes" : "**no**";
  return `| \`${change.page}\` | ${change.screen} | ${sizeOfChange(change)} | ${intended} |`;
}

function listOfChanges(visualChanges: MarkedVisualChange[]): string[] {
  if (visualChanges.length === 0) {
    return ["No Visual changes."];
  }
  const fix = visualChanges.every((change) => change.intended) ? [] : ["", howToFix];
  return ["| Page | Screen | Change | Intended |", "| --- | --- | --- | --- |", ...visualChanges.map(rowOf), ...fix];
}

function listOfUnchangedIntendedPages(pages: string[]): string[] {
  if (pages.length === 0) {
    return [];
  }
  return [
    "",
    "Declared in Intended changes but not changed, which doesn't fail the checks:",
    "",
    ...pages.map((page) => `- \`${page}\``),
  ];
}

function listInProse(names: string[]): string {
  return [names.slice(0, -1).join(", "), names.at(-1)].filter(Boolean).join(" and ");
}

function screensShotLine({ engine, screens }: ScreensShot): string {
  return `Every page shot in ${engine} at ${listInProse(screens)}.`;
}

export function formatVisualChangeReport({
  mainSite,
  visualChanges,
  unchangedIntendedPages,
  screensShot,
}: VisualComparison): string {
  const mainNote =
    mainSite === "nothing to build" ? ["`main` has no site to build, so every page is a new page.", ""] : [];
  return [
    "## Visual-change report",
    "",
    ...mainNote,
    screensShotLine(screensShot),
    "",
    ...listOfChanges(visualChanges),
    ...listOfUnchangedIntendedPages(unchangedIntendedPages),
  ].join("\n");
}
