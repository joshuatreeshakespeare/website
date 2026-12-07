import { describe, expect, test } from "bun:test";
import { makesBaselineBranch } from "./baseline.ts";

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
