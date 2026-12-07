import { describe, expect, test } from "bun:test";
import { baselineBranchName, makesBaselineBranch, readBaseline } from "./baseline.ts";
import type { TimingRecord } from "./timing-record.ts";

describe("makesBaselineBranch", () => {
  test("a push that changed only the Baseline makes no baseline branch", () => {
    const changedPaths = ["baseline/timing-record.json"];
    const makesBranch = makesBaselineBranch(changedPaths);
    expect(makesBranch).toBe(false);
  });

  test("a push that changed another path makes a baseline branch", () => {
    const changedPaths = ["baseline/timing-record.json", "layouts/index.html"];
    const makesBranch = makesBaselineBranch(changedPaths);
    expect(makesBranch).toBe(true);
  });

  test("a push that changed no path makes a baseline branch", () => {
    const changedPaths: string[] = [];
    const makesBranch = makesBaselineBranch(changedPaths);
    expect(makesBranch).toBe(true);
  });
});

describe("baselineBranchName", () => {
  test("names the branch by the UTC time with dashes in place of colons", () => {
    const time = new Date("2026-12-07T18:04:09.123Z");

    expect(baselineBranchName(time)).toBe("baseline/2026-12-07T18-04-09Z");
  });
});

const baselineRecord: TimingRecord = {
  ranIn: "ci",
  commit: "656fc5d0c967d3d3197dbb953c58c30638103f4a",
  branch: "main",
  classification: "Developer change",
  outcome: "success",
  steps: [],
};

function standInGit(treeListing: string) {
  return (args: string[]) => {
    const command = args.join(" ");
    if (command === "ls-tree --name-only origin/main -- baseline/timing-record.json")
      return Promise.resolve(treeListing);
    if (command === "show origin/main:baseline/timing-record.json")
      return Promise.resolve(JSON.stringify(baselineRecord));
    throw new Error(`git ${command}`);
  };
}

describe("readBaseline", () => {
  test("reads the Baseline as it stands on the given ref", async () => {
    const baseline = await readBaseline(standInGit("baseline/timing-record.json\n"), "origin/main");

    expect(baseline).toEqual(baselineRecord);
  });

  test("is no baseline when the ref has no Baseline file", async () => {
    const baseline = await readBaseline(standInGit(""), "origin/main");

    expect(baseline).toBe("no baseline");
  });
});
