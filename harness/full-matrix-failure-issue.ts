import type { FailingSiteTest } from "./failing-site-tests.ts";
import type { Issue } from "./open-or-comment-on-issue.ts";

export function fullMatrixFailureIssue(runUrl: string, failingTests: FailingSiteTest[]): Issue {
  const list = failingTests.map(({ project, test }) => `- ${project}: ${test}`).join("\n");
  return {
    title: "The weekly full matrix of site tests failed on main",
    body: `The weekly \`full-matrix\` workflow's site tests failed on main:\n\n${list}\n\nThe run: ${runUrl}`,
  };
}
