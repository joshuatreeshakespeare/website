import { describe, expect, test } from "bun:test";
import { closedIssueStatus, pullRequestStatus, touchesSite } from "./board-status.ts";

describe("pullRequestStatus", () => {
  test("puts a draft's tickets in progress", () => {
    const status = pullRequestStatus({ draft: true });

    expect(status).toBe("In progress");
  });

  test("puts a ready pull request's tickets in review", () => {
    const status = pullRequestStatus({ draft: false });

    expect(status).toBe("In review");
  });
});

describe("closedIssueStatus", () => {
  test("waits for a release when a merge that touches the site closed it", () => {
    const status = closedIssueStatus({ reason: "COMPLETED", mergedPaths: [["harness/gh.ts", "content/_index.md"]] });

    expect(status).toBe("Ready for release");
  });

  test("is done when a merge that touches only pipelines or the harness closed it", () => {
    const status = closedIssueStatus({
      reason: "COMPLETED",
      mergedPaths: [["harness/gh.ts", ".github/workflows/checks.yml"]],
    });

    expect(status).toBe("Done");
  });

  test("waits for a release when any of its merges touches the site", () => {
    const status = closedIssueStatus({
      reason: "COMPLETED",
      mergedPaths: [["docs/agents/issue-tracker.md"], ["hugo.toml"]],
    });

    expect(status).toBe("Ready for release");
  });

  test("is done when closed as not planned", () => {
    const status = closedIssueStatus({ reason: "NOT_PLANNED", mergedPaths: [["content/_index.md"]] });

    expect(status).toBe("Done");
  });

  test("is done when closed without a merge", () => {
    const status = closedIssueStatus({ reason: "COMPLETED", mergedPaths: [] });

    expect(status).toBe("Done");
  });
});

describe("touchesSite", () => {
  test.each(["content/about.md", "layouts/index.html", "assets/site.css", "static/logo.png", "hugo.toml"])(
    "counts %s as the site",
    (path) => {
      expect(touchesSite([path])).toBe(true);
    },
  );

  test.each([
    "harness/gh.ts",
    "scripts/watch-run.ts",
    "site-tests/home.spec.ts",
    ".github/workflows/checks.yml",
    "docs/adr/0001.md",
    "package.json",
    "contents.md",
  ])("counts %s as pipeline or harness", (path) => {
    expect(touchesSite([path])).toBe(false);
  });
});
