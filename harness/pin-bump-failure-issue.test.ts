import { describe, expect, test } from "bun:test";
import { pinBumpFailureIssue } from "./pin-bump-failure-issue.ts";

const change = {
  branch: "bump-bun-1.4.6",
  title: "Bump Bun from 1.4.5 to 1.4.6",
  body: "Bumps the pinned Bun from 1.4.5 to 1.4.6.",
  files: { ".bun-version": "1.4.6\n" },
};

describe("pinBumpFailureIssue", () => {
  test("titles the issue after the bump it couldn't open", () => {
    const { title } = pinBumpFailureIssue(change, new Error("gh pr create failed: HTTP 403"));

    expect(title).toBe("Couldn't open the pull request to bump Bun from 1.4.5 to 1.4.6");
  });

  test("describes the failure on its branch in the issue's body", () => {
    const { body } = pinBumpFailureIssue(change, new Error("gh pr create failed: HTTP 403"));

    expect(body).toBe(
      "The weekly `bump-pins` workflow couldn't open the pull request on branch bump-bun-1.4.6:\n\ngh pr create failed: HTTP 403",
    );
  });
});
