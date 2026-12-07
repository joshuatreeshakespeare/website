import { describe, expect, test } from "bun:test";
import { chooseBaselineRun } from "./baseline-run.ts";

describe("chooseBaselineRun", () => {
  test("chooses the newest successful run", () => {
    const runs = [
      { databaseId: 101, conclusion: "success", createdAt: "2026-12-04T10:00:00Z" },
      { databaseId: 102, conclusion: "success", createdAt: "2026-12-05T10:00:00Z" },
    ];

    expect(chooseBaselineRun(runs)).toBe(102);
  });
});
