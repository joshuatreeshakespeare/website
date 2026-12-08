import type { IssueSnapshot, Reopening, StatusChange } from "./board-snapshot.ts";
import { movesManually, revivedLabel } from "./board-constants.ts";
import { byPerson, closedAsNotDone, closedPullRequests, dragOf, openSubIssues } from "./board-status.ts";
import type { PlannedChange } from "./plan-board.ts";

export function issueChanges(issue: IssueSnapshot): { issue: IssueSnapshot; changes: PlannedChange[] } {
  return issue.labels.includes(movesManually) ? { issue, changes: [] } : ruledChanges(issue);
}

function ruledChanges(issue: IssueSnapshot): { issue: IssueSnapshot; changes: PlannedChange[] } {
  if (revivedBySubIssues(issue)) {
    return reviveForSubIssues(issue);
  }
  if (finishedBySubIssues(issue)) {
    return {
      issue: { ...issue, state: "CLOSED", stateReason: "COMPLETED" },
      changes: [{ kind: "close", number: issue.number, url: issue.url, reason: "completed" }],
    };
  }
  const reviver = reviverOf(issue);
  if (reviver !== undefined) {
    return revive(issue, reviver);
  }
  if (droppedByDrag(issue)) {
    return {
      issue: { ...issue, state: "CLOSED", stateReason: "NOT_PLANNED" },
      changes: [{ kind: "close", number: issue.number, url: issue.url, reason: "not planned" }],
    };
  }
  return { issue, changes: [] };
}

type Reviver = { by: string | undefined };

function droppedByDrag(issue: IssueSnapshot): boolean {
  const drag = dragOf(issue);
  return issue.state === "OPEN" && drag?.to === "Not done" && afterReviving(issue, drag.at);
}

function afterReviving(issue: IssueSnapshot, time: string): boolean {
  return after(time, issue.lastReopen?.at ?? null) && after(time, issue.revivedAt);
}

function reviverOf(issue: IssueSnapshot): Reviver | undefined {
  return reopenedBy(issue) ?? draggedOutOfNotDoneBy(issue);
}

function reopenedBy(issue: IssueSnapshot): Reviver | undefined {
  const reopening = issue.lastReopen;
  if (issue.state !== "OPEN" || reopening === undefined || !byPerson(reopening.actor)) {
    return undefined;
  }
  return revivesNotDone(issue, reopening) ? { by: reopening.actor } : undefined;
}

function revivesNotDone(issue: IssueSnapshot, reopening: Reopening): boolean {
  const lastSyncAt = issue.card?.lastSyncAt;
  return (
    closedAsNotDone(reopening.closedAs) &&
    after(reopening.at, issue.revivedAt) &&
    lastSyncAt !== undefined &&
    reopening.at > lastSyncAt
  );
}

function draggedOutOfNotDoneBy(issue: IssueSnapshot): Reviver | undefined {
  const drag = dragOf(issue);
  if (drag === undefined || drag.to === "Not done") {
    return undefined;
  }
  const notDoneSince = notDoneSinceOf(issue);
  return notDoneSince !== undefined && after(drag.at, notDoneSince) ? { by: drag.by } : undefined;
}

function notDoneSinceOf(issue: IssueSnapshot): string | null | undefined {
  return issue.state === "CLOSED" ? closedNotDoneAt(issue) : lastClosedPullRequestAt(issue);
}

function closedNotDoneAt(issue: IssueSnapshot): string | null | undefined {
  return closedAsNotDone(issue.stateReason) ? issue.closedAt : undefined;
}

function lastClosedPullRequestAt(issue: IssueSnapshot): string | undefined {
  const closed = closedPullRequests(issue);
  const decidedEarlier =
    issue.pullRequests.some((pullRequest) => pullRequest.state === "OPEN") || openSubIssues(issue).length > 0;
  if (decidedEarlier || closed.length === 0) {
    return undefined;
  }
  return closed.map((pullRequest) => pullRequest.closedAt ?? "").reduce((latest, at) => (at > latest ? at : latest));
}

function revive(issue: IssueSnapshot, reviver: Reviver): { issue: IssueSnapshot; changes: PlannedChange[] } {
  const { number, url } = issue;
  return {
    issue: {
      ...issue,
      state: "OPEN",
      stateReason: null,
      pullRequests: issue.pullRequests.filter((pullRequest) => pullRequest.state !== "CLOSED"),
    },
    changes: [
      ...(issue.state === "CLOSED" ? [{ kind: "reopen" as const, number, url }] : []),
      ...(issue.labels.includes(revivedLabel) ? [{ kind: "unlabel" as const, number, url, label: revivedLabel }] : []),
      { kind: "label", number, url, label: revivedLabel },
      { kind: "comment", number, url, body: revivedComment(reviver) },
    ],
  };
}

function revivedComment(reviver: Reviver): string {
  return reviver.by === undefined ? "Revived from its issue status" : `Revived by @${reviver.by}`;
}

function after(time: string, than: string | null): boolean {
  return than === null || time > than;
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
