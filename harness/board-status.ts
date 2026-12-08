import { boardApp, movesManually, readyLabels } from "./board-constants.ts";
import { boardStatuses, type BoardStatus, type IssueSnapshot, type LinkedPullRequest } from "./board-snapshot.ts";
import { issueStatusMove } from "./issue-status.ts";

export type SubIssueStatus = (number: number) => BoardStatus | undefined;

const sitePaths = ["content/", "layouts/", "assets/", "static/"];

export function byPerson(actor: string | undefined): actor is string {
  return actor !== undefined && actor !== boardApp && actor !== `${boardApp}[bot]`;
}

export type Drag = { to: BoardStatus | undefined; at: string; by: string | undefined };

export function dragOf(issue: IssueSnapshot): Drag | undefined {
  const statusMove = issueStatusMove(issue);
  return statusMove === undefined ? cardDragOf(issue) : { ...statusMove, by: undefined };
}

function cardDragOf(issue: IssueSnapshot): Drag | undefined {
  const lastChange = issue.card?.lastChange;
  return lastChange !== undefined && byPerson(lastChange.actor)
    ? { to: issue.card?.status, at: lastChange.at, by: lastChange.actor }
    : undefined;
}

export function closedPullRequests(issue: IssueSnapshot): LinkedPullRequest[] {
  return issue.pullRequests.filter(
    (pullRequest) =>
      pullRequest.state === "CLOSED" &&
      (issue.revivedAt === null || pullRequest.closedAt === null || pullRequest.closedAt > issue.revivedAt),
  );
}

export function closedAsNotDone(stateReason: string | null): boolean {
  return stateReason === "NOT_PLANNED" || stateReason === "DUPLICATE";
}

export function boardStatus(issue: IssueSnapshot, subIssueStatus: SubIssueStatus): BoardStatus | undefined {
  if (issue.labels.includes(movesManually)) {
    return issueStatusMove(issue)?.to;
  }
  return issue.state === "CLOSED" ? closedStatus(issue) : openStatus(issue, subIssueStatus);
}

export function openSubIssues(issue: IssueSnapshot): number[] {
  return issue.subIssues.filter((subIssue) => subIssue.state === "OPEN").map((subIssue) => subIssue.number);
}

export function touchesSite(paths: string[]): boolean {
  return paths.some((path) => path === "hugo.toml" || sitePaths.some((folder) => path.startsWith(folder)));
}

function closedStatus(issue: IssueSnapshot): BoardStatus {
  if (issue.stateReason !== "COMPLETED") {
    return "Not done";
  }
  const merges = issue.pullRequests.filter((pullRequest) => pullRequest.state === "MERGED");
  return merges.some((merge) => touchesSite(merge.paths)) ? "Ready for release" : "Done";
}

function openStatus(issue: IssueSnapshot, subIssueStatus: SubIssueStatus): BoardStatus {
  const open = issue.pullRequests.filter((pullRequest) => pullRequest.state === "OPEN");
  if (open.some((pullRequest) => !pullRequest.isDraft)) {
    return "In review";
  }
  if (open.length > 0) {
    return "In progress";
  }
  const leastAdvanced = leastAdvancedOf(openSubIssues(issue).map(subIssueStatus));
  if (leastAdvanced !== undefined) {
    return leastAdvanced;
  }
  if (closedPullRequests(issue).length > 0) {
    return "Not done";
  }
  return triagedStatus(issue);
}

function triagedStatus(issue: IssueSnapshot): BoardStatus {
  if (!issue.labels.some((label) => readyLabels.includes(label))) {
    return "Backlog";
  }
  return isClaimed(issue) ? "In progress" : "Ready";
}

function leastAdvancedOf(statuses: (BoardStatus | undefined)[]): BoardStatus | undefined {
  return boardStatuses.find((status) => statuses.includes(status));
}

function isClaimed(issue: IssueSnapshot): boolean {
  return dragOf(issue)?.to === "In progress" || isSyncedToIssueStatus(issue);
}

function isSyncedToIssueStatus(issue: IssueSnapshot): boolean {
  return issue.card?.status === "In progress" && issue.issueStatus?.name === "In progress";
}
