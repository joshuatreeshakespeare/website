import { describe, expect, test } from "bun:test";
import { baselineBranchName, makesBaselineBranch } from "./baseline.ts";

describe("makesBaselineBranch", () => {
  test("a push that changed only the Baseline makes no baseline branch", () => {
    expect(makesBaselineBranch(["baseline/timing-record.json"])).toBe(false);
  });

  test("a push that changed another path makes a baseline branch", () => {
    expect(makesBaselineBranch(["baseline/timing-record.json", "layouts/index.html"])).toBe(true);
  });

  test("a push that changed no path makes a baseline branch", () => {
    expect(makesBaselineBranch([])).toBe(true);
  });
});

describe("baselineBranchName", () => {
  test("names the branch by the UTC time with dashes in place of colons", () => {
    const time = new Date("2026-12-07T18:04:09.123Z");

    expect(baselineBranchName(time)).toBe("baseline/2026-12-07T18-04-09Z");
  });
});
