import { describe, expect, test } from "bun:test";
import { chooseBaselineRun, readBaselineRun } from "./baseline-run.ts";

const mainRunsResponse = JSON.stringify([
  { conclusion: "", createdAt: "2026-12-06T10:00:00Z", databaseId: 103 },
  { conclusion: "success", createdAt: "2026-12-05T10:00:00Z", databaseId: 102 },
]);

function standInGh(args: string[]) {
  const mainRuns = "run list --workflow checks.yml --branch main --event push --json databaseId,conclusion,createdAt";
  if (args.join(" ") !== mainRuns) throw new Error(`gh ${args.join(" ")}`);
  return Promise.resolve(mainRunsResponse);
}

describe("readBaselineRun", () => {
  test("reads the newest successful checks run pushed to main", async () => {
    const baseline = await readBaselineRun(standInGh);

    expect(baseline).toBe(102);
  });
});

describe("chooseBaselineRun", () => {
  test("chooses the newest successful run", () => {
    const runs = [
      { databaseId: 101, conclusion: "success", createdAt: "2026-12-04T10:00:00Z" },
      { databaseId: 102, conclusion: "success", createdAt: "2026-12-05T10:00:00Z" },
    ];

    expect(chooseBaselineRun(runs)).toBe(102);
  });

  test("skips a newer failed run", () => {
    const runs = [
      { databaseId: 101, conclusion: "success", createdAt: "2026-12-04T10:00:00Z" },
      { databaseId: 102, conclusion: "failure", createdAt: "2026-12-05T10:00:00Z" },
    ];

    expect(chooseBaselineRun(runs)).toBe(101);
  });

  test("skips a newer cancelled run", () => {
    const runs = [
      { databaseId: 101, conclusion: "success", createdAt: "2026-12-04T10:00:00Z" },
      { databaseId: 102, conclusion: "cancelled", createdAt: "2026-12-05T10:00:00Z" },
    ];

    expect(chooseBaselineRun(runs)).toBe(101);
  });

  test("finds no baseline when no run succeeded", () => {
    const runs = [{ databaseId: 102, conclusion: "failure", createdAt: "2026-12-05T10:00:00Z" }];

    expect(chooseBaselineRun(runs)).toBeUndefined();
  });
});
