import { applyChanges } from "./apply-changes.ts";
import { boardSummary } from "./board-summary.ts";
import type { Gh } from "./gh.ts";
import { planBoard } from "./plan-board.ts";
import { readBoardItems, readIssues, readIssueStatusIds, readPullRequestIssues } from "./read-board.ts";

export type SyncTarget = { kind: "all" } | { kind: "issue" | "pull-request"; number: number };

export async function syncBoard(gh: Gh, target: SyncTarget, dryRun: boolean): Promise<string> {
  const { issues, drafts } = await startingPoint(gh, target);
  const issueStatusIds = await readIssueStatusIds(gh);
  const changes = planBoard({ issues: await readIssues(gh, issues, issueStatusIds), drafts });
  if (!dryRun) {
    await applyChanges(gh, issueStatusIds, changes);
  }
  return boardSummary(changes, dryRun);
}

async function startingPoint(gh: Gh, target: SyncTarget) {
  switch (target.kind) {
    case "all":
      return readBoardItems(gh);
    case "issue":
      return { issues: [target.number], drafts: [] };
    case "pull-request":
      return { issues: await readPullRequestIssues(gh, target.number), drafts: [] };
  }
}
