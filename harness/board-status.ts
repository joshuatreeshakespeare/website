export type BoardStatus = "In progress" | "In review" | "Ready for release" | "Done";

export type CloseReason = "COMPLETED" | "NOT_PLANNED" | "DUPLICATE";

const sitePaths = ["content/", "layouts/", "assets/", "static/"];

export function pullRequestStatus(pullRequest: { draft: boolean }): BoardStatus {
  return pullRequest.draft ? "In progress" : "In review";
}

export function closedIssueStatus(issue: { reason: CloseReason; mergedPaths: string[][] }): BoardStatus {
  const waitsForRelease = issue.reason === "COMPLETED" && issue.mergedPaths.some(touchesSite);
  return waitsForRelease ? "Ready for release" : "Done";
}

export function touchesSite(paths: string[]): boolean {
  return paths.some((path) => path === "hugo.toml" || sitePaths.some((folder) => path.startsWith(folder)));
}
