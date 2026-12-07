export const boardStatuses = [
  "Not done",
  "Backlog",
  "Ready",
  "In progress",
  "In review",
  "Ready for release",
  "Done",
] as const;

export type BoardStatus = (typeof boardStatuses)[number];

export type CloseReason = "COMPLETED" | "NOT_PLANNED" | "DUPLICATE";

export type LinkedPullRequest = { state: "OPEN" | "CLOSED" | "MERGED"; draft: boolean; paths: string[] };

export type Ticket = {
  state: "OPEN" | "CLOSED";
  reason: CloseReason | null;
  pullRequests: LinkedPullRequest[];
  openSubIssues: (BoardStatus | undefined)[];
  labels: string[];
  card: BoardStatus | undefined;
};

const readyLabels = ["ready-for-agent", "ready-for-human"];

const sitePaths = ["content/", "layouts/", "assets/", "static/"];

export function ticketStatus(ticket: Ticket): BoardStatus | undefined {
  return ticket.state === "CLOSED" ? closedStatus(ticket) : openStatus(ticket);
}

export function revives(ticket: Ticket): boolean {
  return ticket.state === "CLOSED" && ticket.openSubIssues.length > 0;
}

export function touchesSite(paths: string[]): boolean {
  return paths.some((path) => path === "hugo.toml" || sitePaths.some((folder) => path.startsWith(folder)));
}

function closedStatus(ticket: Ticket): BoardStatus {
  if (ticket.reason !== "COMPLETED") {
    return "Not done";
  }
  const merges = ticket.pullRequests.filter((pullRequest) => pullRequest.state === "MERGED");
  return merges.some((merge) => touchesSite(merge.paths)) ? "Ready for release" : "Done";
}

function openStatus(ticket: Ticket): BoardStatus | undefined {
  const open = ticket.pullRequests.filter((pullRequest) => pullRequest.state === "OPEN");
  if (open.some((pullRequest) => !pullRequest.draft)) {
    return "In review";
  }
  if (open.length > 0) {
    return "In progress";
  }
  const leastAdvanced = leastAdvancedOf(ticket.openSubIssues);
  if (leastAdvanced !== undefined) {
    return leastAdvanced;
  }
  if (ticket.pullRequests.some((pullRequest) => pullRequest.state === "CLOSED")) {
    return "Not done";
  }
  return triagedStatus(ticket);
}

function triagedStatus(ticket: Ticket): BoardStatus | undefined {
  if (ticket.card === "In progress") {
    return undefined;
  }
  return ticket.labels.some((label) => readyLabels.includes(label)) ? "Ready" : "Backlog";
}

function leastAdvancedOf(statuses: (BoardStatus | undefined)[]): BoardStatus | undefined {
  return boardStatuses.find((status) => statuses.includes(status));
}
