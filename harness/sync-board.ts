import {
  closedIssueStatus,
  pullRequestStatus,
  type BoardStatus,
  type CloseReason,
  type PullRequestState,
} from "./board-status.ts";
import type { Gh } from "./gh.ts";

export type Move = { issue: string; status: BoardStatus };

const board = {
  owner: "joshuatreeshakespeare",
  number: "1",
  id: "PVT_kwDOFcaLmc4Bu38y",
  statusField: "PVTSSF_lADOFcaLmc4Bu38yzhs6W00",
};

const statusOptions: Record<BoardStatus, string> = {
  "In progress": "4de943f8",
  "In review": "3beb01b0",
  "Not done": "745ee25b",
  "Ready for release": "455a1c68",
  Done: "200c43b9",
};

export async function syncPullRequest(gh: Gh, number: number): Promise<Move[]> {
  const pullRequest = JSON.parse(
    await gh(["pr", "view", String(number), "--json", "state,isDraft,closingIssuesReferences"]),
  ) as { state: PullRequestState; isDraft: boolean; closingIssuesReferences: { url: string }[] };
  const status = pullRequestStatus({ state: pullRequest.state, draft: pullRequest.isDraft });
  const moves: Move[] = [];
  if (status === undefined) {
    return moves;
  }
  for (const issue of pullRequest.closingIssuesReferences) {
    moves.push(await moveCard(gh, issue.url, status));
  }
  return moves;
}

export async function syncClosedIssue(gh: Gh, number: number): Promise<Move[]> {
  const issue = JSON.parse(
    await gh(["issue", "view", String(number), "--json", "url,stateReason,closedByPullRequestsReferences"]),
  ) as { url: string; stateReason: CloseReason; closedByPullRequestsReferences: { number: number }[] };
  const mergedPaths: string[][] = [];
  for (const pullRequest of issue.closedByPullRequestsReferences) {
    if (await merged(gh, pullRequest.number)) {
      mergedPaths.push(await changedPaths(gh, pullRequest.number));
    }
  }
  return [await moveCard(gh, issue.url, closedIssueStatus({ reason: issue.stateReason, mergedPaths }))];
}

async function merged(gh: Gh, number: number): Promise<boolean> {
  const pullRequest = JSON.parse(await gh(["pr", "view", String(number), "--json", "state"])) as { state: string };
  return pullRequest.state === "MERGED";
}

async function changedPaths(gh: Gh, number: number): Promise<string[]> {
  const paths = await gh(["api", "--paginate", `repos/{owner}/{repo}/pulls/${number}/files`, "--jq", ".[].filename"]);
  return paths.trim().split("\n");
}

async function moveCard(gh: Gh, issue: string, status: BoardStatus): Promise<Move> {
  const item = await gh([
    "project",
    "item-add",
    board.number,
    "--owner",
    board.owner,
    "--url",
    issue,
    "--format",
    "json",
    "--jq",
    ".id",
  ]);
  await gh([
    "project",
    "item-edit",
    "--project-id",
    board.id,
    "--field-id",
    board.statusField,
    "--id",
    item.trim(),
    "--single-select-option-id",
    statusOptions[status],
  ]);
  return { issue, status };
}
