import { describe, expect, test } from "bun:test";
import { pullRequestHead } from "./pull-request-head.ts";

describe("pullRequestHead", () => {
  test("finds the commit at the head of a PR from one of the repo's branches", () => {
    const references = "aaa111\trefs/heads/main\nbbb222\trefs/heads/change-previews\nbbb222\trefs/pull/55/head\n";

    expect(pullRequestHead(references, 55)).toBe("bbb222");
  });

  test("refuses a PR whose head is no branch of the repo, as a fork's isn't", () => {
    const references = "aaa111\trefs/heads/main\nccc333\trefs/pull/56/head\n";

    expect(() => pullRequestHead(references, 56)).toThrow("#56 comes from a fork");
  });

  test("refuses a PR the repo has no head for", () => {
    const references = "aaa111\trefs/heads/main\n";

    expect(() => pullRequestHead(references, 57)).toThrow("#57 has no head");
  });
});
