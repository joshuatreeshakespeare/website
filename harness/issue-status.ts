import { movesManually } from "./board-constants.ts";
import type { BoardStatus, IssueSnapshot, IssueStatus } from "./board-snapshot.ts";
import { byPerson } from "./board-status.ts";
import type { PlannedChange } from "./plan-board.ts";

const statusForColumn: Record<BoardStatus, IssueStatus> = {
  "Not done": "Not planned",
  Backlog: "Backlog",
  Ready: "Todo",
  "In progress": "In progress",
  "In review": "In review",
  "Ready for release": "Done",
  Done: "Done",
};

const columnForStatus: Record<IssueStatus, BoardStatus> = {
  Backlog: "Backlog",
  Todo: "Ready",
  "In progress": "In progress",
  "In review": "In review",
  Done: "Done",
  "Not planned": "Not done",
  Duplicate: "Not done",
};

const openColumns: BoardStatus[] = ["Backlog", "Ready", "In progress", "In review"];

function isInColumn(status: IssueStatus, column: BoardStatus | undefined): boolean {
  return column !== undefined && statusForColumn[column] === statusForColumn[columnForStatus[status]];
}

export function issueStatusMove(
  issue: Pick<IssueSnapshot, "issueStatus" | "card">,
): { to: BoardStatus; at: string } | undefined {
  const read = issue.issueStatus;
  if (read?.name === undefined || read.changedAt === undefined) {
    return undefined;
  }
  return isUnfollowed(read.name, read.changedAt, issue)
    ? { to: columnForStatus[read.name], at: read.changedAt }
    : undefined;
}

function isUnfollowed(name: IssueStatus, at: string, issue: Pick<IssueSnapshot, "card">): boolean {
  return !isInColumn(name, issue.card?.status) && isAfterCard(at, issue);
}

function isAfterCard(at: string, issue: Pick<IssueSnapshot, "card">): boolean {
  const cardAt = issue.card?.lastChange?.at;
  return cardAt === undefined || at > cardAt;
}

export function issueStatusChanges(issue: IssueSnapshot, column: BoardStatus | undefined): PlannedChange[] {
  const current = issue.issueStatus;
  if (current === undefined || column === undefined || isMatching(current.name, column)) {
    return [];
  }
  return followsCard(issue, column) ? [setIssueStatus(issue, current.name, column)] : [];
}

function followsCard(issue: IssueSnapshot, column: BoardStatus): boolean {
  if (issue.labels.includes(movesManually)) {
    return !isClosedWithoutAChoice(issue);
  }
  return issue.state === "OPEN" && openColumns.includes(column);
}

function isClosedWithoutAChoice(issue: IssueSnapshot): boolean {
  return issue.state === "CLOSED" && issue.issueStatus?.changedAt === undefined && !cardMovedAfterClose(issue);
}

function cardMovedAfterClose(issue: IssueSnapshot): boolean {
  const lastChange = issue.card?.lastChange;
  return byPerson(lastChange?.actor) && (issue.closedAt === null || lastChange.at > issue.closedAt);
}

function setIssueStatus(issue: IssueSnapshot, from: IssueStatus | undefined, column: BoardStatus): PlannedChange {
  return {
    kind: "setIssueStatus",
    number: issue.number,
    url: issue.url,
    issueId: issue.id,
    from,
    to: statusForColumn[column],
  };
}

function isMatching(name: IssueStatus | undefined, column: BoardStatus): boolean {
  return name !== undefined && isInColumn(name, column);
}
