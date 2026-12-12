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
