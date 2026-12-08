import { describe, expect, test } from "bun:test";
import type { IssueStatus } from "./board-snapshot.ts";
import {
  app,
  closedPullRequest,
  draftPullRequest,
  issueSnapshot,
  issueUrl,
  mergedPullRequest,
  onCard,
  person,
} from "./board-snapshot-fixtures.ts";
import { planBoard } from "./plan-board.ts";

const ready = ["ready-for-agent"];
const plan = (...issues: ReturnType<typeof issueSnapshot>[]) => planBoard({ issues, drafts: [] });
const kindsOf = (changes: ReturnType<typeof planBoard>) => changes.map((change) => change.kind);
const status = (name: IssueStatus | undefined, changedAt?: string) => ({ name, changedAt });
const syncedAt = { actor: app, at: "2026-12-07T02:00:00Z" };
const laterThanCard = "2026-12-07T03:00:00Z";
const setIssueStatus = (from: IssueStatus | undefined, to: IssueStatus) => ({
  kind: "setIssueStatus" as const,
  number: 63,
  url: issueUrl(63),
  issueId: "I_63",
  from,
  to,
});

describe("planBoard issue status mirror", () => {
  test.each([
    ["Backlog", [], "Backlog"],
    ["Ready", ready, "Todo"],
    ["In progress", [], "In progress"],
    ["In review", [], "In review"],
  ] as const)("sets an open ticket's issue status to match its card at %s", (column, labels, expected) => {
    const pullRequests =
      column === "In progress"
        ? [draftPullRequest]
        : column === "In review"
          ? [{ ...draftPullRequest, isDraft: false }]
          : [];
    const issue = issueSnapshot(63, {
      labels: [...labels],
      pullRequests,
      card: onCard(63, column, syncedAt),
      issueStatus: status("Backlog" === expected ? "Todo" : "Backlog"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus(issue.issueStatus?.name, expected)]);
  });

  test("leaves the issue status of a repo that has none", () => {
    const issue = issueSnapshot(63, { labels: ready, card: onCard(63, "Ready", syncedAt), issueStatus: undefined });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("leaves an issue status that already matches its card", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "Ready", syncedAt),
      issueStatus: status("Todo"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("leaves a closed ticket's issue status to GitHub", () => {
    const issue = issueSnapshot(63, {
      state: "CLOSED",
      stateReason: "COMPLETED",
      card: onCard(63, "Done", syncedAt),
      issueStatus: status("Backlog"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("leaves the issue status of an open ticket at Not done", () => {
    const issue = issueSnapshot(63, {
      pullRequests: [closedPullRequest],
      card: onCard(63, "Not done", syncedAt),
      issueStatus: status("Backlog"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("counts Duplicate as the Not done column", () => {
    const issue = issueSnapshot(63, {
      state: "CLOSED",
      stateReason: "DUPLICATE",
      card: onCard(63, "Not done", syncedAt),
      issueStatus: status("Duplicate"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("counts Not planned as the Not done column", () => {
    const issue = issueSnapshot(63, {
      state: "CLOSED",
      stateReason: "NOT_PLANNED",
      card: onCard(63, "Not done", syncedAt),
      issueStatus: status("Not planned"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("counts Done as the Done column", () => {
    const issue = issueSnapshot(63, {
      state: "CLOSED",
      stateReason: "COMPLETED",
      card: onCard(63, "Done", syncedAt),
      issueStatus: status("Done", laterThanCard),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("counts Done as the Ready for release column", () => {
    const issue = issueSnapshot(63, {
      state: "CLOSED",
      stateReason: "COMPLETED",
      pullRequests: [mergedPullRequest(["content/_index.md"])],
      card: onCard(63, "Ready for release", syncedAt),
      issueStatus: status("Done", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("doesn't take a Done status as a drag out of Ready for release", () => {
    const issue = issueSnapshot(63, {
      state: "CLOSED",
      stateReason: "COMPLETED",
      pullRequests: [mergedPullRequest(["content/_index.md"])],
      card: onCard(63, "Ready for release", syncedAt),
      issueStatus: status("Done", laterThanCard),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });
});

describe("planBoard issue status drags", () => {
  test("claims a ready ticket whose issue status a person set to In progress", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "Ready", syncedAt),
      issueStatus: status("In progress", laterThanCard),
    });

    const changes = plan(issue);

    expect(changes).toMatchObject([{ kind: "setStatus", from: "Ready", to: "In progress" }]);
  });

  test("puts back an unlabelled ticket whose issue status a person set to In progress", () => {
    const issue = issueSnapshot(63, {
      card: onCard(63, "Backlog", syncedAt),
      issueStatus: status("In progress", laterThanCard),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus("In progress", "Backlog")]);
  });

  test("keeps the claim of a ticket the sync moved to follow its issue status", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "In progress", { actor: app, at: laterThanCard }),
      issueStatus: status("In progress", "2026-12-07T02:30:00Z"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("ignores an issue status change from before the card's last move", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "Ready", syncedAt),
      issueStatus: status("In progress", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("setStatus");
  });

  test("revives a ticket whose issue status a person moved out of Not done", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      pullRequests: [{ ...closedPullRequest, closedAt: "2026-12-07T01:00:00Z" }],
      card: onCard(63, "Not done", syncedAt),
      issueStatus: status("Todo", laterThanCard),
    });

    const changes = plan(issue);

    expect(changes).toEqual([
      { kind: "label", number: 63, url: issueUrl(63), label: "revived" },
      { kind: "comment", number: 63, url: issueUrl(63), body: "Revived from its issue status" },
      expect.objectContaining({ kind: "setStatus", from: "Not done", to: "Ready" }),
    ]);
  });

  test("takes a person's issue status change to Not done as a drag to Not done", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "Ready", syncedAt),
      issueStatus: status("Not planned", laterThanCard),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).toContain("close");
  });
});

describe("planBoard moves-manually", () => {
  const manual = (overrides = {}) =>
    issueSnapshot(63, { labels: [...ready, "moves-manually"], issueStatus: status("Todo"), ...overrides });

  test("leaves the ticket alone whatever its pull requests say", () => {
    const issue = manual({ pullRequests: [draftPullRequest], card: onCard(63, "Ready", syncedAt) });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("closes the ticket as not planned when its card is dragged to Not done", () => {
    const issue = manual({
      card: onCard(63, "Not done", { actor: person, at: laterThanCard }),
      issueStatus: status("Todo", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus("Todo", "Not planned")]);
  });

  test("moves the card to follow an issue status changed after it", () => {
    const issue = manual({
      card: onCard(63, "Ready", syncedAt),
      issueStatus: status("In review", laterThanCard),
    });

    const changes = plan(issue);

    expect(changes).toMatchObject([{ kind: "setStatus", from: "Ready", to: "In review" }]);
  });

  test("sets the issue status to follow a card moved after it", () => {
    const issue = manual({
      card: onCard(63, "In review", { actor: person, at: laterThanCard }),
      issueStatus: status("Todo", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus("Todo", "In review")]);
  });

  test("closes the ticket when its card is moved to Done", () => {
    const issue = manual({
      card: onCard(63, "Done", { actor: person, at: laterThanCard }),
      issueStatus: status("Todo", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus("Todo", "Done")]);
  });

  test("reopens a closed ticket when its card is moved back to Ready", () => {
    const issue = manual({
      state: "CLOSED",
      stateReason: "COMPLETED",
      card: onCard(63, "Ready", { actor: person, at: laterThanCard }),
      issueStatus: status("Done", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus("Done", "Todo")]);
  });

  test("moves no card when a merged pull request closed the ticket", () => {
    const issue = manual({
      state: "CLOSED",
      stateReason: "COMPLETED",
      pullRequests: [mergedPullRequest(["content/_index.md"])],
      card: onCard(63, "In progress", { actor: person, at: "2026-12-07T01:00:00Z" }),
      issueStatus: status("Done", undefined),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("setStatus");
  });

  test("leaves a ticket a merged pull request closed closed while its card stays put", () => {
    const issue = manual({
      state: "CLOSED",
      stateReason: "COMPLETED",
      closedAt: "2026-12-07T02:00:00Z",
      pullRequests: [mergedPullRequest(["content/_index.md"])],
      card: onCard(63, "In progress", { actor: person, at: "2026-12-07T01:00:00Z" }),
      issueStatus: status("Done", undefined),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("reopens a ticket a merged pull request closed once a person moves its card", () => {
    const issue = manual({
      state: "CLOSED",
      stateReason: "COMPLETED",
      closedAt: "2026-12-07T02:00:00Z",
      pullRequests: [mergedPullRequest(["content/_index.md"])],
      card: onCard(63, "In review", { actor: person, at: laterThanCard }),
      issueStatus: status("Done", undefined),
    });

    const changes = plan(issue);

    expect(changes).toEqual([setIssueStatus("Done", "In review")]);
  });

  test("doesn't reopen a ticket closed as completed that has open sub-issues", () => {
    const issue = manual({
      state: "CLOSED",
      stateReason: "COMPLETED",
      subIssues: [{ number: 65, state: "OPEN" }],
      card: onCard(63, "Done", syncedAt),
      issueStatus: status("Done"),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("reopen");
  });

  test("doesn't revive a ticket a person dragged out of Not done", () => {
    const issue = manual({
      state: "CLOSED",
      stateReason: "NOT_PLANNED",
      closedAt: "2026-12-07T01:00:00Z",
      card: onCard(63, "Ready", { actor: person, at: laterThanCard }),
      issueStatus: status("Not planned", "2026-12-07T01:00:00Z"),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("label");
  });
});
