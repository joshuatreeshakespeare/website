import type { IssueSnapshot, StatusChange } from "./board-snapshot.ts";
import { byPerson, closedAsNotDone, openSubIssues } from "./board-status.ts";
import type { PlannedChange } from "./plan-board.ts";

export function issueChanges(issue: IssueSnapshot): { issue: IssueSnapshot; changes: PlannedChange[] } {
  if (revivedBySubIssues(issue)) {
    return reviveForSubIssues(issue);
  }
  if (finishedBySubIssues(issue)) {
    return {
      issue: { ...issue, state: "CLOSED", stateReason: "COMPLETED" },
      changes: [{ kind: "close", number: issue.number, url: issue.url, reason: "completed" }],
    };
  }
  return { issue, changes: [] };
}

function revivedBySubIssues(issue: IssueSnapshot): boolean {
  return issue.state === "CLOSED" && !closedAsNotDone(issue.stateReason) && openSubIssues(issue).length > 0;
}

function reviveForSubIssues(issue: IssueSnapshot): { issue: IssueSnapshot; changes: PlannedChange[] } {
  const subIssues = openSubIssues(issue)
    .map((number) => `#${number}`)
    .join(", ");
  return {
    issue: { ...issue, state: "OPEN", stateReason: null },
    changes: [
      { kind: "reopen", number: issue.number, url: issue.url },
      {
        kind: "comment",
        number: issue.number,
        url: issue.url,
        body: `Revived because these sub-issues are still open: ${subIssues}.`,
      },
    ],
  };
}

function finishedBySubIssues(issue: IssueSnapshot): boolean {
  return (
    issue.state === "OPEN" &&
    allSubIssuesClosed(issue) &&
    reopenedBySyncFromCompleted(issue) &&
    !draggedSinceReopen(issue)
  );
}

function allSubIssuesClosed(issue: IssueSnapshot): boolean {
  return issue.subIssues.length > 0 && openSubIssues(issue).length === 0;
}

function reopenedBySyncFromCompleted(issue: IssueSnapshot): boolean {
  const reopening = issue.lastReopen;
  return reopening !== undefined && !byPerson(reopening.actor) && !closedAsNotDone(reopening.closedAs);
}

function draggedSinceReopen(issue: IssueSnapshot): boolean {
  const drag = personsLastMove(issue);
  const reopening = issue.lastReopen;
  return drag !== undefined && reopening !== undefined && drag.at > reopening.at;
}

function personsLastMove(issue: IssueSnapshot): StatusChange | undefined {
  const lastChange = issue.card?.lastChange;
  return byPerson(lastChange?.actor) ? lastChange : undefined;
}
