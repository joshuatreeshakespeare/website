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

export type StatusChange = { actor: string | undefined; at: string };

export type Card = {
  itemId: string;
  status: BoardStatus | undefined;
  lastChange: StatusChange | undefined;
  lastSyncAt: string | undefined;
};

export type LinkedPullRequest = {
  number: number;
  state: "OPEN" | "CLOSED" | "MERGED";
  isDraft: boolean;
  closedAt: string | null;
  paths: string[];
};

export type Reopening = { actor: string | undefined; at: string; closedAs: string | null };

export const issueStatuses = [
  "Backlog",
  "Todo",
  "In progress",
  "In review",
  "Done",
  "Not planned",
  "Duplicate",
] as const;

export type IssueStatus = (typeof issueStatuses)[number];

export type IssueStatusRead = { name: IssueStatus | undefined; changedAt: string | undefined };

export type IssueSnapshot = {
  number: number;
  id: string;
  url: string;
  state: "OPEN" | "CLOSED";
  stateReason: string | null;
  labels: string[];
  parent: number | null;
  subIssues: { number: number; state: "OPEN" | "CLOSED" }[];
  pullRequests: LinkedPullRequest[];
  closedAt: string | null;
  lastReopen: Reopening | undefined;
  revivedAt: string | null;
  readForFamily: boolean;
  card: Card | undefined;
  issueStatus: IssueStatusRead | undefined;
};

export type DraftCard = { title: string; card: Card };

export type Snapshot = { issues: IssueSnapshot[]; drafts: DraftCard[] };
