import { changePreviewUrl } from "./change-preview.ts";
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

export function isChangePreviewComment(body: string): boolean {
  return body.startsWith(marker);
}
