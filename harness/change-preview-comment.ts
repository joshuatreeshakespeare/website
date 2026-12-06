import { changePreviewUrl } from "./change-preview.ts";
import { idleDays } from "./idle-change-previews.ts";
import { shortCommit } from "./short-commit.ts";

const marker = "<!-- change-preview -->\n";

export function changePreviewComment(pullRequestNumber: number, commit: string): string {
  return (
    marker +
    `The Change preview of this pull request, built from ${shortCommit(commit)}, is at ${changePreviewUrl(pullRequestNumber)}\n\n` +
    "It's rebuilt on every push, and search engines are asked not to list it. " +
    "GitHub Pages can take a minute or two to show the latest build.\n"
  );
}

export function forkComment(): string {
  return (
    marker +
    "This pull request comes from a fork, so it gets no Change preview: " +
    "a fork's workflows can't hold the key that pushes Change previews to their site. " +
    "Its Intended changes are still checked.\n"
  );
}

export type RemovalReason = "closed" | "idle" | "by hand";

const removalReasons: Record<RemovalReason, string> = {
  closed: "the pull request was merged or closed",
  idle: `it wasn't rebuilt for ${idleDays} days`,
  "by hand": "someone ran the remove-change-preview workflow",
};

const rebuildWorkflowUrl =
  "https://github.com/joshuatreeshakespeare/website/actions/workflows/rebuild-change-preview.yml";

export function removedComment(reason: RemovalReason): string {
  return (
    marker +
    `The Change preview of this pull request was removed because ${removalReasons[reason]}.\n\n` +
    `To bring it back, run the rebuild-change-preview workflow with this pull request's number: ${rebuildWorkflowUrl}\n`
  );
}

export function isChangePreviewComment(body: string): boolean {
  return body.startsWith(marker);
}
