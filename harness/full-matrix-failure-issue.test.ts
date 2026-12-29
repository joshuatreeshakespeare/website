import { describe, expect, test } from "bun:test";
import { fullMatrixFailureIssue } from "./full-matrix-failure-issue.ts";

const runUrl = "https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678";
const runErrors = ["Error: Process from config.webServer was not able to start. Exit code: 1"];
const failingTests = [
  { project: "WebKit phone 390", test: "accessibility.spec.ts › Content site's / passes axe" },
  { project: "Chromium desktop in print", test: "print.spec.ts › the carousel › prints its photo" },
];

describe("fullMatrixFailureIssue", () => {
  test("titles the issue the same for every failing run", () => {
    const { title } = fullMatrixFailureIssue(runUrl, { failingTests, runErrors: [] });

    expect(title).toBe("The weekly full matrix of site tests failed on main");
  });

  test("lists each failing test with its project, then links the failing run", () => {
    const { body } = fullMatrixFailureIssue(runUrl, { failingTests, runErrors: [] });

    expect(body).toBe(
      "The weekly `full-matrix` workflow's site tests failed on main:\n\n" +
        "- WebKit phone 390: accessibility.spec.ts › Content site's / passes axe\n" +
        "- Chromium desktop in print: print.spec.ts › the carousel › prints its photo\n\n" +
        "The run: https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678",
    );
  });

  test("lists each error outside any test after the failing tests", () => {
    const { body } = fullMatrixFailureIssue(runUrl, { failingTests, runErrors });

    expect(body).toContain(
      "- Chromium desktop in print: print.spec.ts › the carousel › prints its photo\n" +
        "- Outside any test: Error: Process from config.webServer was not able to start. Exit code: 1\n\n",
    );
  });

  test("says the reports name no failure when none was found, then links the failing run", () => {
    const { body } = fullMatrixFailureIssue(runUrl, { failingTests: [], runErrors: [] });

    expect(body).toBe(
      "The weekly `full-matrix` workflow failed on main, but no site-test report names a failure, so the run shows why: " +
        "https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678",
    );
  });
});
