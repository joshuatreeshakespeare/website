import { describe, expect, test } from "bun:test";
import { boardSummary } from "./board-summary.ts";
import type { PlannedChange } from "./plan-board.ts";

const url = "https://github.com/joshuatreeshakespeare/website/issues/63";

describe("boardSummary", () => {
  test("counts the changes in its heading", () => {
    const summary = boardSummary([], false);

    expect(summary).toBe("### Sync the board: 0 change(s)");
  });

  test("says when it was a dry run", () => {
    const summary = boardSummary([], true);

    expect(summary).toBe("### Sync the board: 0 change(s) (dry run)");
  });

  test("lists each reopened ticket", () => {
    const summary = boardSummary([{ kind: "reopen", number: 63, url }], false);

    expect(summary.split("\n")[1]).toBe(`- Did reopen ${url}`);
  });

  test("lists each archived draft", () => {
    const summary = boardSummary([{ kind: "archive", subject: { draft: "Idea", itemId: "PVTI_9" } }], true);

    expect(summary.split("\n")[1]).toBe('- Would archive draft "Idea"');
  });

  test("lists each label added", () => {
    const summary = boardSummary([{ kind: "label", number: 63, url, label: "revived" }], false);

    expect(summary.split("\n")[1]).toBe(`- Did label ${url} revived`);
  });

  test("lists each label taken off", () => {
    const summary = boardSummary([{ kind: "unlabel", number: 63, url, label: "revived" }], false);

    expect(summary.split("\n")[1]).toBe(`- Did remove the revived label from ${url}`);
  });

  test("lists each issue status set", () => {
    const summary = boardSummary(
      [{ kind: "setIssueStatus", number: 63, url, issueId: "I_63", from: "Backlog", to: "Todo" }],
      false,
    );

    expect(summary.split("\n")[1]).toBe(`- Did set the issue status of ${url}: Backlog → Todo`);
  });

  test("says when an issue had no status", () => {
    const summary = boardSummary(
      [{ kind: "setIssueStatus", number: 63, url, issueId: "I_63", from: undefined, to: "Todo" }],
      false,
    );

    expect(summary.split("\n")[1]).toBe(`- Did set the issue status of ${url}: no status → Todo`);
  });

  test("lists each ticket closed again", () => {
    const summary = boardSummary([{ kind: "close", number: 63, url, reason: "completed" }], true);

    expect(summary.split("\n")[1]).toBe(`- Would close ${url} as completed`);
  });

  test("lists each comment", () => {
    const summary = boardSummary([{ kind: "comment", number: 63, url, body: "Revived." }], false);

    expect(summary.split("\n")[1]).toBe(`- Did comment on ${url}: Revived.`);
  });

  test("lists each move with who last set the card", () => {
    const move: PlannedChange = {
      kind: "setStatus",
      subject: { number: 63, url, itemId: "PVTI_63" },
      from: "In review",
      to: "In progress",
      lastChange: { actor: "github-project-automation", at: "2026-12-07T01:37:27Z" },
    };

    const summary = boardSummary([move], true);

    expect(summary.split("\n")[1]).toBe(
      `- Would move ${url}: In review → In progress, last set by github-project-automation at 2026-12-07T01:37:27Z`,
    );
  });

  test("names a card that isn't on the board yet", () => {
    const move: PlannedChange = {
      kind: "setStatus",
      subject: { number: 63, url, itemId: undefined },
      from: undefined,
      to: "Done",
      lastChange: undefined,
    };

    const summary = boardSummary([move], false);

    expect(summary.split("\n")[1]).toBe(`- Did move ${url}: not on the board → Done`);
  });

  test("names a draft card by its title", () => {
    const move: PlannedChange = {
      kind: "setStatus",
      subject: { draft: "Idea", itemId: "PVTI_1" },
      from: undefined,
      to: "Backlog",
      lastChange: undefined,
    };

    const summary = boardSummary([move], false);

    expect(summary.split("\n")[1]).toBe(`- Did move draft "Idea": no Status → Backlog`);
  });
});
