import { describe, expect, test } from "bun:test";
import type { JSONReport } from "@playwright/test/reporter";
import { failingSiteTests, siteTestRunErrors } from "./failing-site-tests.ts";

type Status = "skipped" | "expected" | "unexpected" | "flaky";

function spec(title: string, statusByProject: Record<string, Status>) {
  return {
    title,
    tests: Object.entries(statusByProject).map(([projectName, status]) => ({ projectName, status })),
  };
}

const report = {
  suites: [
    {
      title: "accessibility.spec.ts",
      specs: [
        spec("Content site's / passes axe", { "Chromium desktop": "expected", "WebKit phone 390": "unexpected" }),
        spec("Content site's /about/ passes axe", { "Firefox tablet portrait": "flaky" }),
      ],
    },
    {
      title: "print.spec.ts",
      specs: [],
      suites: [
        {
          title: "the carousel",
          specs: [spec("prints its photo", { "Chromium Letter page in print": "unexpected" })],
        },
      ],
    },
  ],
} as unknown as JSONReport;

describe("failingSiteTests", () => {
  test("names each test that failed with its file, its project and the suites it's in", () => {
    const failing = failingSiteTests(report);

    expect(failing).toEqual([
      { project: "WebKit phone 390", test: "accessibility.spec.ts › Content site's / passes axe" },
      { project: "Chromium Letter page in print", test: "print.spec.ts › the carousel › prints its photo" },
    ]);
  });
});

describe("siteTestRunErrors", () => {
  test("names each error outside any test by its message's first line", () => {
    const errorReport = {
      suites: [],
      errors: [
        { message: "Error: Process from config.webServer was not able to start. Exit code: 1\n    at stack line" },
      ],
    } as unknown as JSONReport;

    const errors = siteTestRunErrors(errorReport);

    expect(errors).toEqual(["Error: Process from config.webServer was not able to start. Exit code: 1"]);
  });
});
