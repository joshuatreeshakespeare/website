import type { Issue } from "./open-or-comment-on-issue.ts";

export function fullMatrixFailureIssue(runUrl: string): Issue {
  return {
    title: "The weekly full matrix of site tests failed on main",
    body: `The weekly \`full-matrix\` workflow's site tests failed on main. The run names each failing test and its project:\n\n${runUrl}`,
  };
}
