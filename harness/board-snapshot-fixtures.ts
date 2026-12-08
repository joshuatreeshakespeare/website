import type { Card, IssueSnapshot, LinkedPullRequest } from "./board-snapshot.ts";

export const issueUrl = (number: number) => `https://github.com/joshuatreeshakespeare/website/issues/${number}`;

export function issueSnapshot(number: number, overrides: Partial<IssueSnapshot> = {}): IssueSnapshot {
  return {
    number,
    id: `I_${number}`,
    url: issueUrl(number),
    state: "OPEN",
    stateReason: null,
    labels: [],
    parent: null,
    subIssues: [],
    pullRequests: [],
    closedAt: null,
    lastReopen: undefined,
    revivedAt: null,
    readForFamily: false,
    card: { itemId: `PVTI_${number}`, status: undefined, lastChange: undefined, lastSyncAt: undefined },
    issueStatus: undefined,
    ...overrides,
  };
}

export const mergedPullRequest = (paths: string[]): LinkedPullRequest => ({
  number: 66,
  state: "MERGED",
  isDraft: false,
  closedAt: null,
  paths,
});
export const readyPullRequest: LinkedPullRequest = {
  number: 64,
  state: "OPEN",
  isDraft: false,
  closedAt: null,
  paths: [],
};
export const draftPullRequest: LinkedPullRequest = {
  number: 64,
  state: "OPEN",
  isDraft: true,
  closedAt: null,
  paths: [],
};
export const closedPullRequest: LinkedPullRequest = {
  number: 64,
  state: "CLOSED",
  isDraft: false,
  closedAt: "2026-12-01T00:00:00Z",
  paths: [],
};

export const person = "IanDCarroll";
export const app = "jtsc-website-board";

export const onCard = (number: number, status: Card["status"], lastChange?: Card["lastChange"]): Card => ({
  itemId: `PVTI_${number}`,
  status,
  lastChange,
  lastSyncAt: lastChange?.actor === app ? lastChange.at : undefined,
});
