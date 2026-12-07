import { describe, expect, test } from "bun:test";
import { pullRequestOfRun } from "./pull-request-of-run.ts";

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
