import { describe, expect, test } from "bun:test";
import type { ListedPage } from "./content-change-pages.ts";
import {
  declareIntendedChanges,
  hasUnintendedVisualChange,
  matchIntendedChanges,
  parseIntendedChanges,
} from "./intended-changes.ts";
import type { PageComparison } from "./visual-change-report.ts";

describe("parseIntendedChanges", () => {
  test("reads each page listed under the Intended changes heading", () => {
    const description = "## Intended changes\n\n- `/about/`\n- `/workshop/`\n";

    expect(parseIntendedChanges(description)).toEqual(["/about/", "/workshop/"]);
  });

  test("ignores pages listed under another heading", () => {
    const description =
      "## What changed\n\n- `/about/`\n\n## Intended changes\n\n- `/workshop/`\n\n## Notes\n\n- `/`\n";

    expect(parseIntendedChanges(description)).toEqual(["/workshop/"]);
  });

  test("declares nothing when the description has no Intended changes heading", () => {
    expect(parseIntendedChanges("## What changed\n\n- `/about/`\n")).toEqual([]);
  });

  test("reads a description with Windows line endings, as GitHub sends one edited in the browser", () => {
    const description = "## Intended changes\r\n\r\n- `/about/`\r\n";

    expect(parseIntendedChanges(description)).toEqual(["/about/"]);
  });

  test("ignores the template's example, which sits inside a comment", () => {
    const description = "## Intended changes\n\n<!--\n- `/about/`\n-->\n\n- `/workshop/`\n";

    expect(parseIntendedChanges(description)).toEqual(["/workshop/"]);
  });
});

describe("matchIntendedChanges", () => {
  test("marks a Visual change on a declared page as intended", () => {
    const about: PageComparison = { page: "/about/", screen: "desktop", kind: "new page" };

    expect(matchIntendedChanges([about], ["/about/"]).visualChanges).toEqual([{ ...about, intended: true }]);
  });

  test("marks a Visual change on an undeclared page as not intended", () => {
    const about: PageComparison = { page: "/about/", screen: "desktop", kind: "new page" };

    expect(matchIntendedChanges([about], ["/workshop/"]).visualChanges).toEqual([{ ...about, intended: false }]);
  });

  test("leaves out a page that looks the same", () => {
    const same: PageComparison = {
      page: "/",
      screen: "phone 320",
      kind: "on both sites",
      changedPixels: 0,
      totalPixels: 9,
    };

    expect(matchIntendedChanges([same], ["/"]).visualChanges).toEqual([]);
  });

  test("lists a declared page with no Visual change", () => {
    const same: PageComparison = {
      page: "/",
      screen: "phone 320",
      kind: "on both sites",
      changedPixels: 0,
      totalPixels: 9,
    };

    expect(matchIntendedChanges([same], ["/"]).unchangedIntendedPages).toEqual(["/"]);
  });
});

describe("hasUnintendedVisualChange", () => {
  test("is true for any Visual change when nothing is declared", () => {
    const about: PageComparison = { page: "/about/", screen: "desktop", kind: "removed page" };

    expect(hasUnintendedVisualChange(matchIntendedChanges([about], []))).toBe(true);
  });

  test("is false when every Visual change was declared", () => {
    const about: PageComparison = { page: "/about/", screen: "desktop", kind: "removed page" };

    expect(hasUnintendedVisualChange(matchIntendedChanges([about], ["/about/"]))).toBe(false);
  });

  test("is false when a declared page has no Visual change", () => {
    expect(hasUnintendedVisualChange(matchIntendedChanges([], ["/about/"]))).toBe(false);
  });
});

describe("declareIntendedChanges", () => {
  const listedPages: ListedPage[] = [
    { source: "content/_index.md", page: "/" },
    { source: "content/about/index.md", page: "/about/" },
  ];

  test("declares a Content change's pages from the files it touches", () => {
    const change = { changedPaths: ["content/about/elks-lodge.jpg"], description: "", listedPages };

    expect(declareIntendedChanges(change)).toEqual(["/about/"]);
  });

  test("declares pages a Content change's description lists beside the pages its files touch", () => {
    const change = {
      changedPaths: ["content/about/elks-lodge.jpg"],
      description: "## Intended changes\n\n- `/`\n",
      listedPages,
    };

    expect(declareIntendedChanges(change)).toEqual(["/about/", "/"]);
  });

  test("declares once a page a Content change's description lists and its files touch", () => {
    const change = {
      changedPaths: ["content/about/elks-lodge.jpg"],
      description: "## Intended changes\n\n- `/about/`\n",
      listedPages,
    };

    expect(declareIntendedChanges(change)).toEqual(["/about/"]);
  });

  test("declares a Developer change's pages from its description", () => {
    const change = {
      changedPaths: ["layouts/baseof.html"],
      description: "## Intended changes\n\n- `/`\n",
      listedPages,
    };

    expect(declareIntendedChanges(change)).toEqual(["/"]);
  });
});
