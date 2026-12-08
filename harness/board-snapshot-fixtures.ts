import type { IssueSnapshot, LinkedPullRequest } from "./board-snapshot.ts";

export const issueUrl = (number: number) => `https://github.com/joshuatreeshakespeare/website/issues/${number}`;

export function issueSnapshot(number: number, overrides: Partial<IssueSnapshot> = {}): IssueSnapshot {
  return {
    number,
    url: issueUrl(number),
    state: "OPEN",
    stateReason: null,
    labels: [],
    parent: null,
    subIssues: [],
    pullRequests: [],
    lastReopen: undefined,
    readForFamily: false,
    card: { itemId: `PVTI_${number}`, status: undefined, lastChange: undefined },
    ...overrides,
  };
}

export const mergedPullRequest = (paths: string[]): LinkedPullRequest => ({
  number: 66,
  state: "MERGED",
  isDraft: false,
  paths,
});
export const readyPullRequest: LinkedPullRequest = { number: 64, state: "OPEN", isDraft: false, paths: [] };
export const draftPullRequest: LinkedPullRequest = { number: 64, state: "OPEN", isDraft: true, paths: [] };
export const closedPullRequest: LinkedPullRequest = { number: 64, state: "CLOSED", isDraft: false, paths: [] };
