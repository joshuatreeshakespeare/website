import { classifyChange } from "./classify-change.ts";
import { contentChangePages, type ListedPage } from "./content-change-pages.ts";
import type { PageComparison } from "./visual-change-report.ts";

const heading = "## Intended changes";
const listedPage = /^- `(\/[^`]*)`/;

function sectionLines(description: string): string[] {
  const lines = description.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  const start = lines.indexOf(heading) + 1;
  if (start === 0) {
    return [];
  }
  const length = lines.slice(start).findIndex((line) => line.startsWith("#"));
  return lines.slice(start, length === -1 ? undefined : start + length);
}

export function parseIntendedChanges(description: string): string[] {
  return sectionLines(description)
    .map((line) => listedPage.exec(line)?.[1])
    .filter((page) => page !== undefined);
}

export type ProposedChange = { changedPaths: string[]; description: string; listedPages: ListedPage[] };

export function declareIntendedChanges({ changedPaths, description, listedPages }: ProposedChange): string[] {
  const describedPages = parseIntendedChanges(description);
  return classifyChange(changedPaths) === "Content change"
    ? [...new Set([...contentChangePages(changedPaths, listedPages), ...describedPages])]
    : describedPages;
}

function isVisualChange(page: PageComparison): boolean {
  return page.kind !== "on both sites" || page.changedPixels > 0;
}

export type MarkedChange<Change> = Change & { intended: boolean };

export function markIntended<Change extends { page: string }>(
  changes: Change[],
  intendedPages: string[],
): MarkedChange<Change>[] {
  return changes.map((change) => ({ ...change, intended: intendedPages.includes(change.page) }));
}

export function hasUnintendedChange(changes: { intended: boolean }[]): boolean {
  return changes.some((change) => !change.intended);
}

export type MarkedVisualChange = MarkedChange<PageComparison>;

export type IntendedChangesMatch = { visualChanges: MarkedVisualChange[]; unchangedIntendedPages: string[] };

export function matchIntendedChanges(pages: PageComparison[], intendedPages: string[]): IntendedChangesMatch {
  const visualChanges = markIntended(pages.filter(isVisualChange), intendedPages);
  const changedPages = new Set(visualChanges.map((change) => change.page));
  return { visualChanges, unchangedIntendedPages: intendedPages.filter((page) => !changedPages.has(page)) };
}
