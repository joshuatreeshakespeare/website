import { describe, expect, test } from "bun:test";
import { formatVisualChangeReport, type PageComparison } from "./visual-change-report.ts";

describe("formatVisualChangeReport", () => {
  test("says there are no Visual changes when every page matches", () => {
    const pages: PageComparison[] = [
      { page: "/", width: "desktop", kind: "on both sites", changedPixels: 0, totalPixels: 1000 },
    ];

    expect(formatVisualChangeReport({ mainSite: "built", pages })).toContain("No Visual changes.");
  });

  test("lists a changed page with its size of change", () => {
    const pages: PageComparison[] = [
      { page: "/about/", width: "desktop", kind: "on both sites", changedPixels: 25, totalPixels: 1000 },
    ];

    expect(formatVisualChangeReport({ mainSite: "built", pages })).toContain(
      "| `/about/` | desktop | 2.5% of the page (25 pixels) |",
    );
  });

  test("lists a page only the change has as a new page", () => {
    const pages: PageComparison[] = [{ page: "/workshop/", width: "mobile", kind: "new page" }];

    expect(formatVisualChangeReport({ mainSite: "built", pages })).toContain("| `/workshop/` | mobile | new page |");
  });

  test("lists a page only main has as a removed page", () => {
    const pages: PageComparison[] = [{ page: "/workshop/", width: "mobile", kind: "removed page" }];

    expect(formatVisualChangeReport({ mainSite: "built", pages })).toContain(
      "| `/workshop/` | mobile | removed page |",
    );
  });

  test("says so when main has no site to build", () => {
    const pages: PageComparison[] = [{ page: "/", width: "desktop", kind: "new page" }];

    expect(formatVisualChangeReport({ mainSite: "nothing to build", pages })).toContain(
      "`main` has no site to build, so every page is a new page.",
    );
  });

  test("opens with the report's heading", () => {
    expect(formatVisualChangeReport({ mainSite: "built", pages: [] })).toStartWith("## Visual-change report\n");
  });

  test("shows a change under a tenth of a percent as under 0.1%", () => {
    const pages: PageComparison[] = [
      { page: "/", width: "desktop", kind: "on both sites", changedPixels: 3, totalPixels: 1_000_000 },
    ];

    expect(formatVisualChangeReport({ mainSite: "built", pages })).toContain("| under 0.1% of the page (3 pixels) |");
  });
});
