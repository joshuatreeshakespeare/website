import type { FailingSiteTest } from "./failing-site-tests.ts";
import type { Issue } from "./open-or-comment-on-issue.ts";

export type FullMatrixFailures = { failingTests: FailingSiteTest[]; runErrors: string[] };

const title = "The weekly full matrix of site tests failed on main";

export function fullMatrixFailureIssue(runUrl: string, { failingTests, runErrors }: FullMatrixFailures): Issue {
  const lines = [
    ...failingTests.map(({ project, test }) => `- ${project}: ${test}`),
    ...runErrors.map((error) => `- Outside any test: ${error}`),
  ];
  if (lines.length === 0) {
    return {
      title,
      body: `The weekly \`full-matrix\` workflow failed on main, but no site-test report names a failure, so the run shows why: ${runUrl}`,
    };
  }
  return {
    title,
    body: `The weekly \`full-matrix\` workflow's site tests failed on main:\n\n${lines.join("\n")}\n\nThe run: ${runUrl}`,
  };
}
