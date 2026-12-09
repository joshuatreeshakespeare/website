import { describe, expect, test } from "bun:test";
import { fullMatrixFailureIssue } from "./full-matrix-failure-issue.ts";

const runUrl = "https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678";
const failingTests = [
  { project: "WebKit phone 390", test: "accessibility.spec.ts › Content site's / passes axe" },
  { project: "Chromium desktop in print", test: "print.spec.ts › the carousel › prints its photo" },
];

describe("fullMatrixFailureIssue", () => {
  test("titles the issue the same for every failing run", () => {
    const { title } = fullMatrixFailureIssue(runUrl, failingTests);

    expect(title).toBe("The weekly full matrix of site tests failed on main");
  });

  test("lists each failing test with its project, then links the failing run", () => {
    const { body } = fullMatrixFailureIssue(runUrl, failingTests);

    expect(body).toBe(
      "The weekly `full-matrix` workflow's site tests failed on main:\n\n" +
        "- WebKit phone 390: accessibility.spec.ts › Content site's / passes axe\n" +
        "- Chromium desktop in print: print.spec.ts › the carousel › prints its photo\n\n" +
        "The run: https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678",
    );
  });
});
