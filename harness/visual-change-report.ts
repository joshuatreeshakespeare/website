import type { PageKind } from "./page-pairs.ts";
import type { ScreenWidth } from "./screens.ts";

type PageOnBothSites = {
  page: string;
  width: ScreenWidth;
  kind: Extract<PageKind, "on both sites">;
  changedPixels: number;
  totalPixels: number;
};

type PageOnOneSite = { page: string; width: ScreenWidth; kind: Exclude<PageKind, "on both sites"> };

export type PageComparison = PageOnBothSites | PageOnOneSite;

export type VisualComparison = { mainSite: "built" | "nothing to build"; pages: PageComparison[] };

export function isVisualChange(page: PageComparison): boolean {
  return page.kind !== "on both sites" || page.changedPixels > 0;
}

function sizeOfChange(page: PageComparison): string {
  if (page.kind !== "on both sites") {
    return page.kind;
  }
  const percent = Math.round((page.changedPixels / page.totalPixels) * 1000) / 10;
  const share = percent === 0 ? "under 0.1%" : `${percent}%`;
  return `${share} of the page (${page.changedPixels} pixels)`;
}

function listOfChanges(pages: PageComparison[]): string[] {
  const changed = pages.filter(isVisualChange);
  if (changed.length === 0) {
    return ["No Visual changes."];
  }
  const rows = changed.map((page) => `| \`${page.page}\` | ${page.width} | ${sizeOfChange(page)} |`);
  return ["| Page | Width | Change |", "| --- | --- | --- |", ...rows];
}

export function formatVisualChangeReport({ mainSite, pages }: VisualComparison): string {
  const mainNote =
    mainSite === "nothing to build" ? ["`main` has no site to build, so every page is a new page.", ""] : [];
  return ["## Visual-change report", "", ...mainNote, ...listOfChanges(pages)].join("\n");
}
