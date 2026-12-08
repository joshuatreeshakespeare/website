import { describe, expect, test } from "bun:test";
import type { Card } from "./board-snapshot.ts";
import { draftPullRequest, issueSnapshot, issueUrl } from "./board-snapshot-fixtures.ts";
import { planBoard } from "./plan-board.ts";

const person = "IanDCarroll";
const app = "jtsc-website-board";

const onCard = (number: number, status: Card["status"], lastChange?: Card["lastChange"]): Card => ({
  itemId: `PVTI_${number}`,
  status,
  lastChange,
  lastSyncAt: lastChange?.actor === app ? lastChange.at : undefined,
});

const ready = ["ready-for-agent"];

describe("planBoard moves", () => {
  test("moves a card whose Status differs from the ticket's state", () => {
    const issue = issueSnapshot(63, { pullRequests: [draftPullRequest], card: onCard(63, "Ready") });

    const changes = planBoard({ issues: [issue], drafts: [] });

    expect(changes).toEqual([
      {
        kind: "setStatus",
        subject: { number: 63, url: issueUrl(63), itemId: "PVTI_63" },
        from: "Ready",
        to: "In progress",
        lastChange: undefined,
      },
    ]);
  });

  test("leaves a card whose Status already matches", () => {
    const issue = issueSnapshot(63, { pullRequests: [draftPullRequest], card: onCard(63, "In progress") });

    const changes = planBoard({ issues: [issue], drafts: [] });

    expect(changes).toEqual([]);
  });

  test("names who last changed the card in the move", () => {
    const lastChange = { actor: "github-project-automation", at: "2026-12-07T01:37:27Z" };
    const issue = issueSnapshot(63, { labels: ready, card: onCard(63, "Backlog", lastChange) });

    const [change] = planBoard({ issues: [issue], drafts: [] });

    expect(change).toMatchObject({ lastChange });
  });

  test("adds a ticket that isn't on the board when it moves its card", () => {
    const issue = issueSnapshot(63, { labels: ready, card: undefined });

    const [change] = planBoard({ issues: [issue], drafts: [] });

    expect(change).toMatchObject({ subject: { number: 63, itemId: undefined }, from: undefined, to: "Ready" });
  });

  test("leaves a card at its Status when the rules leave the ticket alone", () => {
    const issue = issueSnapshot(14, { labels: ready, card: onCard(14, "In progress") });

    const changes = planBoard({ issues: [issue], drafts: [] });

    expect(changes).toEqual([]);
  });
});

describe("planBoard families", () => {
  test("follows a sub-issue's Status as the plan settles it", () => {
    const parent = issueSnapshot(62, { subIssues: [{ number: 65, state: "OPEN" }], card: onCard(62, "Backlog") });
    const subIssue = issueSnapshot(65, { pullRequests: [draftPullRequest], card: onCard(65, "Ready") });

    const changes = planBoard({ issues: [parent, subIssue], drafts: [] });

    expect(changes.map((change) => change.kind === "setStatus" && [change.subject, change.to])).toEqual([
      [{ number: 62, url: issueUrl(62), itemId: "PVTI_62" }, "In progress"],
      [{ number: 65, url: issueUrl(65), itemId: "PVTI_65" }, "In progress"],
    ]);
  });

  test("doesn't add an issue read only for its parent's Status to the board", () => {
    const parent = issueSnapshot(62, { subIssues: [{ number: 65, state: "OPEN" }], card: onCard(62, "Backlog") });
    const subIssue = issueSnapshot(65, { labels: ready, readForFamily: true, card: undefined });

    const changes = planBoard({ issues: [parent, subIssue], drafts: [] });

    expect(changes.map((change) => change.kind === "setStatus" && change.subject)).toEqual([
      { number: 62, url: issueUrl(62), itemId: "PVTI_62" },
    ]);
  });

  test("still moves a sub-issue the run is about", () => {
    const subIssue = issueSnapshot(65, { labels: ready, readForFamily: false, card: undefined });

    const changes = planBoard({ issues: [subIssue], drafts: [] });

    expect(changes).toHaveLength(1);
  });

  test("still moves the card of a sub-issue already on the board, read only for its family", () => {
    const subIssue = issueSnapshot(65, { labels: ready, readForFamily: true, card: onCard(65, "Backlog") });

    const changes = planBoard({ issues: [subIssue], drafts: [] });

    expect(changes).toHaveLength(1);
  });
});

describe("planBoard drafts", () => {
  test("puts a draft card in the Backlog", () => {
    const draft = { title: "Idea", card: onCard(1, undefined) };

    const changes = planBoard({ issues: [], drafts: [draft] });

    expect(changes).toEqual([
      {
        kind: "setStatus",
        subject: { draft: "Idea", itemId: "PVTI_1" },
        from: undefined,
        to: "Backlog",
        lastChange: undefined,
      },
    ]);
  });

  test.each(["Ready", "In progress", "In review"] as const)("leaves a draft a person put in %s", (status) => {
    const draft = { title: "Idea", card: onCard(1, status) };

    const changes = planBoard({ issues: [], drafts: [draft] });

    expect(changes).toEqual([]);
  });

  test("archives a draft a person dragged to Not done", () => {
    const draft = { title: "Idea", card: onCard(1, "Not done") };

    const changes = planBoard({ issues: [], drafts: [draft] });

    expect(changes).toEqual([{ kind: "archive", subject: { draft: "Idea", itemId: "PVTI_1" } }]);
  });

  test("leaves a draft card already in the Backlog", () => {
    const draft = { title: "Idea", card: onCard(1, "Backlog") };

    const changes = planBoard({ issues: [], drafts: [draft] });

    expect(changes).toEqual([]);
  });
});

const completedWithOpenSubIssue = {
  state: "CLOSED" as const,
  stateReason: "COMPLETED",
  subIssues: [{ number: 65, state: "OPEN" as const }],
};
const openSubIssue = issueSnapshot(65, { labels: ready, readForFamily: true, card: onCard(65, "Ready") });

describe("planBoard revival by sub-issues", () => {
  test("reopens a ticket closed as completed while a sub-issue is open, naming the sub-issue", () => {
    const parent = issueSnapshot(62, { ...completedWithOpenSubIssue, card: onCard(62, "Done") });

    const changes = planBoard({ issues: [parent, openSubIssue], drafts: [] });

    expect(changes.slice(0, 2)).toEqual([
      { kind: "reopen", number: 62, url: issueUrl(62) },
      {
        kind: "comment",
        number: 62,
        url: issueUrl(62),
        body: "Revived because these sub-issues are still open: #65.",
      },
    ]);
  });

  test("follows its sub-issues once revived", () => {
    const parent = issueSnapshot(62, { ...completedWithOpenSubIssue, card: onCard(62, "Done") });

    const changes = planBoard({ issues: [parent, openSubIssue], drafts: [] });

    expect(changes[2]).toMatchObject({ kind: "setStatus", from: "Done", to: "Ready" });
  });

  test.each(["NOT_PLANNED", "DUPLICATE"])("leaves a ticket closed as %s closed at Not done", (stateReason) => {
    const parent = issueSnapshot(62, { ...completedWithOpenSubIssue, stateReason, card: onCard(62, "Done") });

    const changes = planBoard({ issues: [parent, openSubIssue], drafts: [] });

    expect(changes).toMatchObject([{ kind: "setStatus", to: "Not done" }]);
  });
});

const reopenedBySync = { actor: app, at: "2026-12-07T02:00:00Z", closedAs: "COMPLETED" };
const finishedParent = {
  subIssues: [{ number: 65, state: "CLOSED" as const }],
  lastReopen: reopenedBySync,
  card: onCard(62, "In progress", { actor: app, at: "2026-12-07T02:00:05Z" }),
};

describe("planBoard re-closing", () => {
  test("closes as completed again a ticket the sync reopened once its sub-issues all closed", () => {
    const parent = issueSnapshot(62, finishedParent);

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes[0]).toEqual({ kind: "close", number: 62, url: issueUrl(62), reason: "completed" });
  });

  test("moves the re-closed ticket to Done", () => {
    const parent = issueSnapshot(62, finishedParent);

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes[1]).toMatchObject({ kind: "setStatus", from: "In progress", to: "Done" });
  });

  test("leaves a ticket a person reopened open", () => {
    const parent = issueSnapshot(62, {
      ...finishedParent,
      lastReopen: { ...reopenedBySync, actor: person },
    });

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes.map((change) => change.kind)).not.toContain("close");
  });

  test("leaves a ticket whose card a person dragged since the reopen open", () => {
    const parent = issueSnapshot(62, {
      ...finishedParent,
      card: onCard(62, "Backlog", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes.map((change) => change.kind)).not.toContain("close");
  });

  test("re-closes a ticket whose card a person dragged before the reopen", () => {
    const parent = issueSnapshot(62, {
      ...finishedParent,
      card: onCard(62, "Done", { actor: person, at: "2026-12-07T01:00:00Z" }),
    });

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes[0]).toMatchObject({ kind: "close" });
  });

  test("leaves a ticket a person revived from Not done open", () => {
    const parent = issueSnapshot(62, {
      ...finishedParent,
      lastReopen: { ...reopenedBySync, closedAs: "NOT_PLANNED" },
    });

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes.map((change) => change.kind)).not.toContain("close");
  });

  test("leaves open a ticket with a sub-issue still open", () => {
    const parent = issueSnapshot(62, { ...finishedParent, subIssues: [{ number: 65, state: "OPEN" }] });

    const changes = planBoard({ issues: [parent, openSubIssue], drafts: [] });

    expect(changes.map((change) => change.kind)).not.toContain("close");
  });

  test("leaves open a ticket that has no sub-issues", () => {
    const parent = issueSnapshot(62, { ...finishedParent, subIssues: [] });

    const changes = planBoard({ issues: [parent], drafts: [] });

    expect(changes.map((change) => change.kind)).not.toContain("close");
  });
});
