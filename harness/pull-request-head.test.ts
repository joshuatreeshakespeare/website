import { describe, expect, test } from "bun:test";
import { pullRequestHead } from "./pull-request-head.ts";

describe("pullRequestHead", () => {
  test("names the head GitHub keeps for a PR from one of the repo's branches", () => {
    expect(pullRequestHead({ number: 55, isCrossRepository: false })).toBe("refs/pull/55/head");
  });

  test("refuses a PR from a fork", () => {
    expect(() => pullRequestHead({ number: 56, isCrossRepository: true })).toThrow("#56 comes from a fork");
  });
});
