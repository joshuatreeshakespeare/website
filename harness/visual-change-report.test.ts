import { describe, expect, expectTypeOf, test } from "bun:test";
import type { MarkedVisualChange } from "./intended-changes.ts";
import { formatVisualChangeReport, type PageComparison, type ScreensShot } from "./visual-change-report.ts";

const screensShot: ScreensShot = { engine: "Chromium", screens: ["phone 320", "desktop"] };

function report(visualChanges: MarkedVisualChange[], unchangedIntendedPages: string[] = []): string {
  return formatVisualChangeReport({ mainSite: "built", visualChanges, unchangedIntendedPages, screensShot });
}

describe("formatVisualChangeReport", () => {
  test("says there are no Visual changes when every page matches", () => {
    expect(report([])).toContain("No Visual changes.");
  });

  test("names the engine and screens it shot when there are no Visual changes", () => {
    expect(report([])).toContain("Every page shot in Chromium at phone 320 and desktop.\n\nNo Visual changes.");
  });

  test("lists a changed page with its size of change", () => {
    const about: MarkedVisualChange = {
      page: "/about/",
      screen: "desktop",
      kind: "on both sites",
      changedPixels: 25,
      totalPixels: 1000,
      intended: true,
    };

    expect(report([about])).toContain("| `/about/` | desktop | 2.5% of the page (25 pixels) |");
  });

  test("lists a page only the change has as a new page", () => {
    const workshop: MarkedVisualChange = { page: "/workshop/", screen: "phone 320", kind: "new page", intended: true };

    expect(report([workshop])).toContain("| `/workshop/` | phone 320 | new page |");
  });

  test("lists a page only main has as a removed page", () => {
    const workshop: MarkedVisualChange = {
      page: "/workshop/",
      screen: "phone 320",
      kind: "removed page",
      intended: true,
    };

    expect(report([workshop])).toContain("| `/workshop/` | phone 320 | removed page |");
  });

  test("says so when main has no site to build", () => {
    const home: MarkedVisualChange = { page: "/", screen: "desktop", kind: "new page", intended: true };

    expect(
      formatVisualChangeReport({
        mainSite: "nothing to build",
        visualChanges: [home],
        unchangedIntendedPages: [],
        screensShot,
      }),
    ).toContain("`main` has no site to build, so every page is a new page.");
  });

  test("opens with the report's heading", () => {
    expect(report([])).toStartWith("## Visual-change report\n");
  });

  test("shows a change under a tenth of a percent as under 0.1%", () => {
    const home: MarkedVisualChange = {
      page: "/",
      screen: "desktop",
      kind: "on both sites",
      changedPixels: 3,
      totalPixels: 1_000_000,
      intended: true,
    };

    expect(report([home])).toContain("| under 0.1% of the page (3 pixels) |");
  });

  test("marks a declared Visual change as intended", () => {
    const workshop: MarkedVisualChange = { page: "/workshop/", screen: "phone 320", kind: "new page", intended: true };

    expect(report([workshop])).toContain("| `/workshop/` | phone 320 | new page | yes |");
  });

  test("marks an undeclared Visual change as not intended", () => {
    const workshop: MarkedVisualChange = { page: "/workshop/", screen: "phone 320", kind: "new page", intended: false };

    expect(report([workshop])).toContain("| `/workshop/` | phone 320 | new page | **no** |");
  });

  test("lists a declared page with no Visual change", () => {
    expect(report([], ["/about/"])).toContain(
      "Declared in Intended changes but not changed, which doesn't fail the checks:\n\n- `/about/`",
    );
  });

  test("says how to fix a Visual change that wasn't intended", () => {
    const workshop: MarkedVisualChange = { page: "/workshop/", screen: "phone 320", kind: "new page", intended: false };

    expect(report([workshop])).toContain(
      "A Visual change on a page the pull request doesn't list under Intended changes fails the checks. If it's meant, add the page there; if not, fix the change.",
    );
  });
});

describe("PageComparison", () => {
  test("takes only a screen the Visual change report shoots", () => {
    expectTypeOf<"phone 32">().not.toExtend<PageComparison["screen"]>();
  });
});
