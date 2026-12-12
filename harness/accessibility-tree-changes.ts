import type { VisualChangeScreenName } from "./visual-change-screens.ts";

export type PageTrees = { page: string; screen: VisualChangeScreenName; before: string; after: string };

export type MarkedAccessibilityTreeChange = PageTrees & { intended: boolean };

export function matchAccessibilityTreeChanges(
  trees: PageTrees[],
  intendedPages: string[],
): MarkedAccessibilityTreeChange[] {
  return trees
    .filter(({ before, after }) => before !== after)
    .map((tree) => ({ ...tree, intended: intendedPages.includes(tree.page) }));
}

export function hasUnintendedAccessibilityTreeChange(changes: MarkedAccessibilityTreeChange[]): boolean {
  return changes.some((change) => !change.intended);
}

const howToFix =
  "An accessibility-tree change on a page the pull request doesn't list under Intended changes fails the checks. If it's meant, add the page there; if not, fix the change.";

function sharedLeadingLines(before: string[], after: string[]): number {
  const firstDifferent = before.findIndex((line, index) => line !== after[index]);
  return Math.min(firstDifferent === -1 ? before.length : firstDifferent, after.length);
}

function differenceLines(before: string[], after: string[]): string[] {
  const leading = sharedLeadingLines(before, after);
  const trailing = sharedLeadingLines(before.slice(leading).reverse(), after.slice(leading).reverse());
  return [
    ...before.slice(0, leading).map((line) => `  ${line}`),
    ...before.slice(leading, before.length - trailing).map((line) => `- ${line}`),
    ...after.slice(leading, after.length - trailing).map((line) => `+ ${line}`),
    ...before.slice(before.length - trailing).map((line) => `  ${line}`),
  ];
}

function sectionOf({ page, screen, before, after, intended }: MarkedAccessibilityTreeChange): string[] {
  return [
    `### \`${page}\` at ${screen}, ${intended ? "intended" : "**not intended**"}`,
    "",
    "```diff",
    ...differenceLines(before.split("\n"), after.split("\n")),
    "```",
    "",
  ];
}

export function formatAccessibilityTreeReport(changes: MarkedAccessibilityTreeChange[]): string {
  if (changes.length === 0) {
    return ["## Accessibility-tree changes", "", "No accessibility-tree changes."].join("\n");
  }
  const fix = hasUnintendedAccessibilityTreeChange(changes) ? [howToFix] : [];
  return ["## Accessibility-tree changes", "", ...changes.flatMap(sectionOf), ...fix].join("\n").trimEnd();
}
