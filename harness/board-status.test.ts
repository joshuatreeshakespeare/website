import { describe, expect, test } from "bun:test";
import { revives, ticketStatus, touchesSite, type LinkedPullRequest, type Ticket } from "./board-status.ts";

const open: Ticket = { state: "OPEN", reason: null, pullRequests: [], openSubIssues: [], labels: [], card: undefined };
const completed: Ticket = { ...open, state: "CLOSED", reason: "COMPLETED" };

const merged = (paths: string[]): LinkedPullRequest => ({ state: "MERGED", draft: false, paths });
const ready: LinkedPullRequest = { state: "OPEN", draft: false, paths: [] };
const draft: LinkedPullRequest = { state: "OPEN", draft: true, paths: [] };
const closedUnmerged: LinkedPullRequest = { state: "CLOSED", draft: false, paths: [] };

describe("ticketStatus of a closed ticket", () => {
  test("waits for a release when a merge that touches the site closed it", () => {
    const status = ticketStatus({ ...completed, pullRequests: [merged(["harness/gh.ts", "content/_index.md"])] });

    expect(status).toBe("Ready for release");
  });

  test("waits for a release when any of its merges touches the site", () => {
    const status = ticketStatus({ ...completed, pullRequests: [merged(["docs/a.md"]), merged(["hugo.toml"])] });

    expect(status).toBe("Ready for release");
  });

  test("is done when its merges touch only pipelines or the harness", () => {
    const status = ticketStatus({ ...completed, pullRequests: [merged(["harness/gh.ts", ".github/workflows/x.yml"])] });

    expect(status).toBe("Done");
  });

  test("is done when only a pull request that wasn't merged touched the site", () => {
    const status = ticketStatus({ ...completed, pullRequests: [{ ...closedUnmerged, paths: ["content/_index.md"] }] });

    expect(status).toBe("Done");
  });

  test("is done when completed without a merge", () => {
    const status = ticketStatus({ ...completed, pullRequests: [closedUnmerged] });

    expect(status).toBe("Done");
  });

  test.each(["NOT_PLANNED", "DUPLICATE"] as const)("is not done when closed as %s", (reason) => {
    const status = ticketStatus({ ...completed, reason, pullRequests: [merged(["content/_index.md"])] });

    expect(status).toBe("Not done");
  });
});

describe("ticketStatus of an open ticket", () => {
  test("is in review while a linked pull request is ready", () => {
    const status = ticketStatus({ ...open, pullRequests: [draft, ready] });

    expect(status).toBe("In review");
  });

  test("is in progress while a linked pull request is a draft", () => {
    const status = ticketStatus({ ...open, pullRequests: [closedUnmerged, draft] });

    expect(status).toBe("In progress");
  });

  test("follows its least advanced open sub-issue", () => {
    const status = ticketStatus({ ...open, openSubIssues: ["In review", "Ready", undefined] });

    expect(status).toBe("Ready");
  });

  test("counts a sub-issue that isn't done as the least advanced", () => {
    const status = ticketStatus({ ...open, openSubIssues: ["Backlog", "Not done"] });

    expect(status).toBe("Not done");
  });

  test("follows its sub-issues before a pull request closed without merging", () => {
    const status = ticketStatus({ ...open, pullRequests: [closedUnmerged], openSubIssues: ["In progress"] });

    expect(status).toBe("In progress");
  });

  test("follows its own open pull request before its sub-issues", () => {
    const status = ticketStatus({ ...open, pullRequests: [ready], openSubIssues: ["Ready"] });

    expect(status).toBe("In review");
  });

  test("is not done when its pull request closed without merging", () => {
    const status = ticketStatus({ ...open, pullRequests: [closedUnmerged] });

    expect(status).toBe("Not done");
  });

  test("passes over a merge from before it reopened", () => {
    const status = ticketStatus({ ...open, pullRequests: [merged(["content/_index.md"])], card: "Ready" });

    expect(status).toBe("Backlog");
  });

  test.each(["ready-for-agent", "ready-for-human"])("is ready when labelled %s", (label) => {
    const status = ticketStatus({ ...open, labels: ["accessibility", label] });

    expect(status).toBe("Ready");
  });

  test("is in the backlog without a ready label", () => {
    const status = ticketStatus({ ...open, labels: ["needs-triage"], card: "Ready" });

    expect(status).toBe("Backlog");
  });

  test("passes over sub-issues that aren't on the board", () => {
    const status = ticketStatus({ ...open, labels: ["ready-for-agent"], openSubIssues: [undefined] });

    expect(status).toBe("Ready");
  });

  test("stays in progress while a person works on it without a pull request", () => {
    const status = ticketStatus({ ...open, labels: ["ready-for-human"], card: "In progress" });

    expect(status).toBeUndefined();
  });
});

describe("revives", () => {
  test("revives a closed ticket with an open sub-issue", () => {
    expect(revives({ ...completed, openSubIssues: ["Ready"] })).toBe(true);
  });

  test("leaves a closed ticket with no open sub-issue closed", () => {
    expect(revives(completed)).toBe(false);
  });

  test("has nothing to revive in an open ticket", () => {
    expect(revives({ ...open, openSubIssues: ["Ready"] })).toBe(false);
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
