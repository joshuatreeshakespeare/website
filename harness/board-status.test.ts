import { describe, expect, test } from "bun:test";
import type { BoardStatus, IssueSnapshot } from "./board-snapshot.ts";
import {
  closedPullRequest,
  draftPullRequest,
  issueSnapshot,
  mergedPullRequest,
  readyPullRequest,
} from "./board-snapshot-fixtures.ts";
import { boardStatus, touchesSite } from "./board-status.ts";

const open = issueSnapshot(63);
const completed = issueSnapshot(63, { state: "CLOSED", stateReason: "COMPLETED" });

function statusOf(issue: IssueSnapshot, subIssueStatuses: (BoardStatus | undefined)[] = []) {
  const withSubIssues = {
    ...issue,
    subIssues: subIssueStatuses.map((_, index) => ({ number: 100 + index, state: "OPEN" as const })),
  };
  return boardStatus(withSubIssues, (number) => subIssueStatuses[number - 100]);
}

describe("boardStatus of a closed ticket", () => {
  test("waits for a release when a merge that touches the site closed it", () => {
    const status = statusOf({
      ...completed,
      pullRequests: [mergedPullRequest(["harness/gh.ts", "content/_index.md"])],
    });

    expect(status).toBe("Ready for release");
  });

  test("waits for a release when any of its merges touches the site", () => {
    const status = statusOf({
      ...completed,
      pullRequests: [mergedPullRequest(["docs/a.md"]), mergedPullRequest(["hugo.toml"])],
    });

    expect(status).toBe("Ready for release");
  });

  test("is done when its merges touch only pipelines or the harness", () => {
    const status = statusOf({
      ...completed,
      pullRequests: [mergedPullRequest(["harness/gh.ts", ".github/workflows/x.yml"])],
    });

    expect(status).toBe("Done");
  });

  test("is done when only a pull request that wasn't merged touched the site", () => {
    const status = statusOf({
      ...completed,
      pullRequests: [{ ...closedPullRequest, paths: ["content/_index.md"] }],
    });

    expect(status).toBe("Done");
  });

  test("is done when completed without a merge", () => {
    const status = statusOf({ ...completed, pullRequests: [closedPullRequest] });

    expect(status).toBe("Done");
  });

  test.each(["NOT_PLANNED", "DUPLICATE"])("is not done when closed as %s", (stateReason) => {
    const status = statusOf({
      ...completed,
      stateReason,
      pullRequests: [mergedPullRequest(["content/_index.md"])],
    });

    expect(status).toBe("Not done");
  });
});

describe("boardStatus of an open ticket", () => {
  test("is in review while a linked pull request is ready", () => {
    const status = statusOf({ ...open, pullRequests: [draftPullRequest, readyPullRequest] });

    expect(status).toBe("In review");
  });

  test("is in progress while a linked pull request is a draft", () => {
    const status = statusOf({ ...open, pullRequests: [closedPullRequest, draftPullRequest] });

    expect(status).toBe("In progress");
  });

  test("follows its least advanced open sub-issue", () => {
    const status = statusOf(open, ["In review", "Ready", undefined]);

    expect(status).toBe("Ready");
  });

  test("counts a sub-issue that isn't done as the least advanced", () => {
    const status = statusOf(open, ["Backlog", "Not done"]);

    expect(status).toBe("Not done");
  });

  test("follows its sub-issues before a pull request closed without merging", () => {
    const status = statusOf({ ...open, pullRequests: [closedPullRequest] }, ["In progress"]);

    expect(status).toBe("In progress");
  });

  test("follows its own open pull request before its sub-issues", () => {
    const status = statusOf({ ...open, pullRequests: [readyPullRequest] }, ["Ready"]);

    expect(status).toBe("In review");
  });

  test("is not done when its pull request closed without merging", () => {
    const status = statusOf({ ...open, pullRequests: [closedPullRequest] });

    expect(status).toBe("Not done");
  });

  test("passes over a merge from before it reopened", () => {
    const status = statusOf({
      ...open,
      pullRequests: [mergedPullRequest(["content/_index.md"])],
      card: { itemId: "PVTI_63", status: "Ready", lastChange: undefined, lastSyncAt: undefined },
    });

    expect(status).toBe("Backlog");
  });

  test.each(["ready-for-agent", "ready-for-human"])("is ready when labelled %s", (label) => {
    const status = statusOf({ ...open, labels: ["accessibility", label] });

    expect(status).toBe("Ready");
  });

  test("is in the backlog without a ready label", () => {
    const status = statusOf({
      ...open,
      labels: ["needs-triage"],
      card: { itemId: "PVTI_63", status: "Ready", lastChange: undefined, lastSyncAt: undefined },
    });

    expect(status).toBe("Backlog");
  });

  test("passes over sub-issues that aren't on the board", () => {
    const status = statusOf({ ...open, labels: ["ready-for-agent"] }, [undefined]);

    expect(status).toBe("Ready");
  });

  test("stays in progress when a person claims it before a pull request", () => {
    const status = statusOf({
      ...open,
      labels: ["ready-for-human"],
      card: {
        itemId: "PVTI_63",
        status: "In progress",
        lastChange: { actor: "IanDCarroll", at: "2026-12-07T03:00:00Z" },
        lastSyncAt: undefined,
      },
    });

    expect(status).toBe("In progress");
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
