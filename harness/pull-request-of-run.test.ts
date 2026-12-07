import { describe, expect, test } from "bun:test";
import { pullRequestOfRun, readPullRequestOfRun } from "./pull-request-of-run.ts";

function standInGh(args: string[]) {
  const openPullsFromForkBranch = "api --method GET repos/{owner}/{repo}/pulls -f state=open -f head=a-fork:fix-typo";
  if (args.join(" ") !== openPullsFromForkBranch) throw new Error(`gh ${args.join(" ")}`);
  return Promise.resolve(JSON.stringify([{ number: 52, head: { sha: "9f4129cdeadbeef", ref: "fix-typo" } }]));
}

describe("readPullRequestOfRun", () => {
  test("reads the open PR from the branch and owner the run checked", async () => {
    const pullRequest = await readPullRequestOfRun(standInGh, {
      owner: "a-fork",
      branch: "fix-typo",
      commit: "9f4129cdeadbeef",
    });

    expect(pullRequest).toBe(52);
  });
});

describe("pullRequestOfRun", () => {
  test("finds the open PR whose head is the commit the run checked", () => {
    const pulls = [{ number: 52, head: { sha: "9f4129cdeadbeef" } }];

    expect(pullRequestOfRun(pulls, "9f4129cdeadbeef")).toBe(52);
  });

  test("finds none once the PR's head has moved past the commit the run checked", () => {
    const pulls = [{ number: 52, head: { sha: "a1b2c3dfeedface" } }];

    expect(pullRequestOfRun(pulls, "9f4129cdeadbeef")).toBeUndefined();
  });
});
