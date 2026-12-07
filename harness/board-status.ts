export type BoardStatus = "In progress" | "In review" | "Not done" | "Ready for release" | "Done";

export type PullRequestState = "OPEN" | "CLOSED" | "MERGED";

export type CloseReason = "COMPLETED" | "NOT_PLANNED" | "DUPLICATE";

const sitePaths = ["content/", "layouts/", "assets/", "static/"];

export function pullRequestStatus(pullRequest: { state: PullRequestState; draft: boolean }): BoardStatus | undefined {
  if (pullRequest.state === "MERGED") {
    return undefined;
  }
  if (pullRequest.state === "CLOSED") {
    return "Not done";
  }
  return pullRequest.draft ? "In progress" : "In review";
}

export function closedIssueStatus(issue: { reason: CloseReason; mergedPaths: string[][] }): BoardStatus {
  const waitsForRelease = issue.reason === "COMPLETED" && issue.mergedPaths.some(touchesSite);
  return waitsForRelease ? "Ready for release" : "Done";
}

export function touchesSite(paths: string[]): boolean {
  return paths.some((path) => path === "hugo.toml" || sitePaths.some((folder) => path.startsWith(folder)));
}
