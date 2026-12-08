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
};

export type LinkedPullRequest = {
  number: number;
  state: "OPEN" | "CLOSED" | "MERGED";
  isDraft: boolean;
  paths: string[];
};

export type Reopening = { actor: string | undefined; at: string; closedAs: string | null };

export type IssueSnapshot = {
  number: number;
  url: string;
  state: "OPEN" | "CLOSED";
  stateReason: string | null;
  labels: string[];
  parent: number | null;
  subIssues: { number: number; state: "OPEN" | "CLOSED" }[];
  pullRequests: LinkedPullRequest[];
  lastReopen: Reopening | undefined;
  readForFamily: boolean;
  card: Card | undefined;
};

export type DraftCard = { title: string; card: Card };

export type Snapshot = { issues: IssueSnapshot[]; drafts: DraftCard[] };
