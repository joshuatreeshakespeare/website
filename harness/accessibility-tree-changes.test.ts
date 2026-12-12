import { describe, expect, test } from "bun:test";
import {
  formatAccessibilityTreeReport,
  hasUnintendedAccessibilityTreeChange,
  matchAccessibilityTreeChanges,
  type PageTrees,
} from "./accessibility-tree-changes.ts";
import type { ListedPage } from "./content-change-pages.ts";
import { declareIntendedChanges } from "./intended-changes.ts";

const renamedHeading: PageTrees = {
  page: "/workshop/",
  screen: "desktop",
  before: '- heading "Workshop" [level=1]',
  after: '- heading "Summer workshop" [level=1]',
};

describe("matchAccessibilityTreeChanges", () => {
  test("marks a tree change on an intended page as intended", () => {
    expect(matchAccessibilityTreeChanges([renamedHeading], ["/workshop/"])).toEqual([
      { ...renamedHeading, intended: true },
    ]);
  });

  test("marks a tree change on any other page as not intended", () => {
    expect(matchAccessibilityTreeChanges([renamedHeading], ["/about/"])).toEqual([
      { ...renamedHeading, intended: false },
    ]);
  });

  test("leaves out a page whose tree is the same", () => {
    const same: PageTrees = { page: "/", screen: "phone 320", before: "- main", after: "- main" };

    expect(matchAccessibilityTreeChanges([same], [])).toEqual([]);
  });
});

describe("hasUnintendedAccessibilityTreeChange", () => {
  test("is true when a tree changed on a page that isn't intended", () => {
    expect(hasUnintendedAccessibilityTreeChange(matchAccessibilityTreeChanges([renamedHeading], []))).toBe(true);
  });

  test("is false when every tree change is on an intended page", () => {
    const changes = matchAccessibilityTreeChanges([renamedHeading], ["/workshop/"]);

    expect(hasUnintendedAccessibilityTreeChange(changes)).toBe(false);
  });
});

describe("a Content change's accessibility-tree changes", () => {
  const listedPages: ListedPage[] = [
    { source: "content/about/index.md", page: "/about/" },
    { source: "content/workshop/index.md", page: "/workshop/" },
  ];

  test("pass when the tree changes on the page whose file the change touches", () => {
    const intendedPages = declareIntendedChanges({
      changedPaths: ["content/workshop/index.md"],
      description: "",
      listedPages,
    });

    const changes = matchAccessibilityTreeChanges([renamedHeading], intendedPages);

    expect(hasUnintendedAccessibilityTreeChange(changes)).toBe(false);
  });

  test("fail when the tree changes on a page the change doesn't touch", () => {
    const intendedPages = declareIntendedChanges({
      changedPaths: ["content/about/index.md"],
      description: "",
      listedPages,
    });

    const changes = matchAccessibilityTreeChanges([renamedHeading], intendedPages);

    expect(hasUnintendedAccessibilityTreeChange(changes)).toBe(true);
  });
});

describe("formatAccessibilityTreeReport", () => {
  test("says there are no accessibility-tree changes when every tree matches", () => {
    expect(formatAccessibilityTreeReport([])).toContain("No accessibility-tree changes.");
  });

  test("heads each change with its page, its screen and whether it's intended", () => {
    const report = formatAccessibilityTreeReport([{ ...renamedHeading, intended: false }]);

    expect(report).toContain("### `/workshop/` at desktop, **not intended**");
  });

  test("shows a change as the lines main had and the lines the change has", () => {
    const change = {
      page: "/",
      screen: "phone 320",
      before: '- main:\n  - heading "Home" [level=1]\n  - paragraph: Welcome',
      after: '- main:\n  - heading "Welcome home" [level=1]\n  - paragraph: Welcome',
      intended: true,
    } as const;

    expect(formatAccessibilityTreeReport([change])).toContain(
      '```diff\n  - main:\n-   - heading "Home" [level=1]\n+   - heading "Welcome home" [level=1]\n    - paragraph: Welcome\n```',
    );
  });

  test("says how to fix an unintended change", () => {
    const report = formatAccessibilityTreeReport([{ ...renamedHeading, intended: false }]);

    expect(report).toContain("doesn't list under Intended changes fails the checks");
  });
});
