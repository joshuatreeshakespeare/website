import { describe, expect, test } from "bun:test";
import {
  app,
  closedPullRequest,
  draftPullRequest,
  issueSnapshot,
  issueUrl,
  onCard,
  person,
} from "./board-snapshot-fixtures.ts";
import { planBoard } from "./plan-board.ts";

const ready = ["ready-for-agent"];
const kindsOf = (changes: ReturnType<typeof planBoard>) => changes.map((change) => change.kind);
const plan = (...issues: ReturnType<typeof issueSnapshot>[]) => planBoard({ issues, drafts: [] });

describe("planBoard drag to Not done", () => {
  test("closes as not planned an open ticket a person dragged to Not done", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "Not done", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([{ kind: "close", number: 63, url: issueUrl(63), reason: "not planned" }]);
  });

  test("leaves open a ticket the sync put at Not done", () => {
    const issue = issueSnapshot(63, {
      pullRequests: [closedPullRequest],
      card: onCard(63, "Not done", { actor: app, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("leaves open a ticket reopened after the drag", () => {
    const issue = issueSnapshot(63, {
      lastReopen: { actor: person, at: "2026-12-07T04:00:00Z", closedAs: "COMPLETED" },
      card: onCard(63, "Not done", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("close");
  });

  test("leaves open a ticket revived after the drag", () => {
    const issue = issueSnapshot(63, {
      revivedAt: "2026-12-07T04:00:00Z",
      card: onCard(63, "Not done", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("close");
  });

  test("drops a ticket with a draft pull request when a person dragged it to Not done", () => {
    const issue = issueSnapshot(63, {
      pullRequests: [draftPullRequest],
      card: onCard(63, "Not done", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).toEqual(["close"]);
  });
});

describe("planBoard claims", () => {
  test("leaves a ready ticket a person dragged to In progress there", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "In progress", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test.each(["ready-for-agent", "ready-for-human"])("claims a ticket labelled %s", (label) => {
    const issue = issueSnapshot(63, {
      labels: [label],
      card: onCard(63, "In progress", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("puts back in the Backlog an unlabelled ticket a person dragged to In progress", () => {
    const issue = issueSnapshot(63, {
      card: onCard(63, "In progress", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toMatchObject([{ kind: "setStatus", from: "In progress", to: "Backlog" }]);
  });

  test("returns to Ready a ready ticket whose In progress the sync set", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      card: onCard(63, "In progress", { actor: app, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toMatchObject([{ kind: "setStatus", from: "In progress", to: "Ready" }]);
  });

  test("moves a claimed ticket to In review when its pull request is ready", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      pullRequests: [{ ...draftPullRequest, isDraft: false }],
      card: onCard(63, "In progress", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toMatchObject([{ kind: "setStatus", to: "In review" }]);
  });
});

describe("planBoard revival by drag", () => {
  const closedNotPlanned = {
    state: "CLOSED" as const,
    stateReason: "NOT_PLANNED",
    closedAt: "2026-12-07T01:00:00Z",
    labels: ready,
  };

  test("revives a ticket closed as not planned that a person dragged out of Not done", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      card: onCard(63, "Ready", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([
      { kind: "reopen", number: 63, url: issueUrl(63) },
      { kind: "label", number: 63, url: issueUrl(63), label: "revived" },
      { kind: "comment", number: 63, url: issueUrl(63), body: `Revived by @${person}` },
    ]);
  });

  test("leaves a ticket closed as not planned at Not done when the sync put its card there", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      card: onCard(63, "Not done", { actor: app, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("leaves a ticket closed before a person's drag from before the close", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      card: onCard(63, "Ready", { actor: person, at: "2026-12-07T00:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("reopen");
  });

  test("revives a ticket closed as a duplicate", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      stateReason: "DUPLICATE",
      card: onCard(63, "Backlog", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).toContain("reopen");
  });

  test("takes the revived label off before adding it again", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      labels: [...ready, "revived"],
      revivedAt: "2026-12-06T00:00:00Z",
      card: onCard(63, "Ready", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).toEqual(["reopen", "unlabel", "label", "comment"]);
  });

  test("moves the revived ticket's card by the rules", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      card: onCard(63, "In review", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes.at(-1)).toMatchObject({ kind: "setStatus", from: "In review", to: "Ready" });
  });

  test("revives an open ticket a person dragged out of Not done after its pull request closed", () => {
    const issue = issueSnapshot(63, {
      labels: ready,
      pullRequests: [{ ...closedPullRequest, closedAt: "2026-12-07T01:00:00Z" }],
      card: onCard(63, "Ready", { actor: person, at: "2026-12-07T03:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).toEqual(["label", "comment"]);
  });

  test("ignores a pull request closed before the revival", () => {
    const issue = issueSnapshot(63, {
      labels: [...ready, "revived"],
      revivedAt: "2026-12-07T02:00:00Z",
      pullRequests: [{ ...closedPullRequest, closedAt: "2026-12-07T01:00:00Z" }],
      card: onCard(63, "Ready", { actor: app, at: "2026-12-07T02:00:05Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("counts a pull request closed after the revival", () => {
    const issue = issueSnapshot(63, {
      labels: [...ready, "revived"],
      revivedAt: "2026-12-07T02:00:00Z",
      pullRequests: [{ ...closedPullRequest, closedAt: "2026-12-07T03:00:00Z" }],
      card: onCard(63, "Ready", { actor: app, at: "2026-12-07T02:00:05Z" }),
    });

    const changes = plan(issue);

    expect(changes).toMatchObject([{ kind: "setStatus", to: "Not done" }]);
  });
});

describe("planBoard revival by reopening", () => {
  const closedNotPlanned = { labels: ready, closedAt: "2026-12-07T01:00:00Z" };

  test("revives a ticket a person reopened after the sync last set its card", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      lastReopen: { actor: person, at: "2026-12-07T03:00:00Z", closedAs: "NOT_PLANNED" },
      card: onCard(63, "Not done", { actor: app, at: "2026-12-07T02:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([
      { kind: "label", number: 63, url: issueUrl(63), label: "revived" },
      { kind: "comment", number: 63, url: issueUrl(63), body: `Revived by @${person}` },
      expect.objectContaining({ kind: "setStatus", from: "Not done", to: "Ready" }),
    ]);
  });

  test("leaves a reopen from before the sync last set the card", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      lastReopen: { actor: person, at: "2026-12-07T01:30:00Z", closedAs: "NOT_PLANNED" },
      card: onCard(63, "Ready", { actor: app, at: "2026-12-07T02:00:00Z" }),
    });

    const changes = plan(issue);

    expect(changes).toEqual([]);
  });

  test("leaves a reopen on a card the sync has never set", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      lastReopen: { actor: person, at: "2026-12-07T03:00:00Z", closedAs: "NOT_PLANNED" },
      card: onCard(63, "Backlog"),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("label");
  });

  test("leaves a reopen of a ticket that was closed as completed", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      lastReopen: { actor: person, at: "2026-12-07T03:00:00Z", closedAs: "COMPLETED" },
      card: onCard(63, "Done", { actor: app, at: "2026-12-07T02:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("label");
  });

  test("leaves a reopen the sync made", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      lastReopen: { actor: app, at: "2026-12-07T03:00:00Z", closedAs: "NOT_PLANNED" },
      card: onCard(63, "Not done", { actor: app, at: "2026-12-07T02:00:00Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("label");
  });

  test("leaves a reopen that came before the last revival", () => {
    const issue = issueSnapshot(63, {
      ...closedNotPlanned,
      revivedAt: "2026-12-07T04:00:00Z",
      lastReopen: { actor: person, at: "2026-12-07T03:00:00Z", closedAs: "NOT_PLANNED" },
      card: onCard(63, "Ready", { actor: app, at: "2026-12-07T04:00:05Z" }),
    });

    const changes = plan(issue);

    expect(kindsOf(changes)).not.toContain("label");
  });
});
