import { boardApp, readyLabels } from "./board-constants.ts";
import { boardStatuses, type BoardStatus, type IssueSnapshot } from "./board-snapshot.ts";

export type SubIssueStatus = (number: number) => BoardStatus | undefined;

const sitePaths = ["content/", "layouts/", "assets/", "static/"];

export function byPerson(actor: string | undefined): actor is string {
  return actor !== undefined && actor !== boardApp && actor !== `${boardApp}[bot]`;
}

export function closedAsNotDone(stateReason: string | null): boolean {
  return stateReason === "NOT_PLANNED" || stateReason === "DUPLICATE";
}

export function boardStatus(issue: IssueSnapshot, subIssueStatus: SubIssueStatus): BoardStatus | undefined {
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

function openStatus(issue: IssueSnapshot, subIssueStatus: SubIssueStatus): BoardStatus | undefined {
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
  if (issue.pullRequests.some((pullRequest) => pullRequest.state === "CLOSED")) {
    return "Not done";
  }
  return triagedStatus(issue);
}

function triagedStatus(issue: IssueSnapshot): BoardStatus | undefined {
  if (issue.card?.status === "In progress") {
    return undefined;
  }
  return issue.labels.some((label) => readyLabels.includes(label)) ? "Ready" : "Backlog";
}

function leastAdvancedOf(statuses: (BoardStatus | undefined)[]): BoardStatus | undefined {
  return boardStatuses.find((status) => statuses.includes(status));
}
