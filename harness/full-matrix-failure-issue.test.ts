import { describe, expect, test } from "bun:test";
import { fullMatrixFailureIssue } from "./full-matrix-failure-issue.ts";

const runUrl = "https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678";

describe("fullMatrixFailureIssue", () => {
  test("titles the issue the same for every failing run", () => {
    const { title } = fullMatrixFailureIssue(runUrl);

    expect(title).toBe("The weekly full matrix of site tests failed on main");
  });

  test("links the failing run in the issue's body", () => {
    const { body } = fullMatrixFailureIssue(runUrl);

    expect(body).toBe(
      "The weekly `full-matrix` workflow's site tests failed on main. The run names each failing test and its project:\n\n" +
        "https://github.com/joshuatreeshakespeare/website/actions/runs/20012345678",
    );
  });
});
