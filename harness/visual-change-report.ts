import type { ScreenWidth } from "./screens.ts";

type ComparedPage = {
  page: string;
  width: ScreenWidth;
  kind: "compared";
  changedPixels: number;
  totalPixels: number;
};

type UnpairedPage = { page: string; width: ScreenWidth; kind: "new page" | "removed page" };

export type PageComparison = ComparedPage | UnpairedPage;

export type VisualComparison = { mainSite: "built" | "nothing to build"; pages: PageComparison[] };

function isVisualChange(page: PageComparison): boolean {
  return page.kind !== "compared" || page.changedPixels > 0;
}

function sizeOfChange(page: PageComparison): string {
  if (page.kind !== "compared") {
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
