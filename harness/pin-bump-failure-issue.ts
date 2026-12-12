import type { Issue } from "./open-or-comment-on-issue.ts";
import type { PinBumpChange } from "./pin-bump-change.ts";

export function pinBumpFailureIssue(change: PinBumpChange, error: Error): Issue {
  return {
    title: `Couldn't open the pull request to ${change.title.replace(/^Bump/, "bump")}`,
    body: `The weekly \`bump-pins\` workflow couldn't open the pull request on branch ${change.branch}:\n\n${error.message}`,
  };
}
