import type { IntendedChangesMatch, MarkedVisualChange } from "./intended-changes.ts";
import type { PageKind } from "./page-pairs.ts";
import type { ScreenWidth } from "./visual-change-screens.ts";

type PageOnBothSites = {
  page: string;
  width: ScreenWidth;
  kind: Extract<PageKind, "on both sites">;
  changedPixels: number;
  totalPixels: number;
};

type PageOnOneSite = { page: string; width: ScreenWidth; kind: Exclude<PageKind, "on both sites"> };

export type PageComparison = PageOnBothSites | PageOnOneSite;

export type MainSite = "built" | "nothing to build";

export type VisualComparison = IntendedChangesMatch & { mainSite: MainSite };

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
  return `| \`${change.page}\` | ${change.width} | ${sizeOfChange(change)} | ${intended} |`;
}

function listOfChanges(visualChanges: MarkedVisualChange[]): string[] {
  if (visualChanges.length === 0) {
    return ["No Visual changes."];
  }
  const fix = visualChanges.every((change) => change.intended) ? [] : ["", howToFix];
  return ["| Page | Width | Change | Intended |", "| --- | --- | --- | --- |", ...visualChanges.map(rowOf), ...fix];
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

export function formatVisualChangeReport({
  mainSite,
  visualChanges,
  unchangedIntendedPages,
}: VisualComparison): string {
  const mainNote =
    mainSite === "nothing to build" ? ["`main` has no site to build, so every page is a new page.", ""] : [];
  return [
    "## Visual-change report",
    "",
    ...mainNote,
    ...listOfChanges(visualChanges),
    ...listOfUnchangedIntendedPages(unchangedIntendedPages),
  ].join("\n");
}
