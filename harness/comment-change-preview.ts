import { isChangePreviewComment } from "./change-preview-comment.ts";
import type { Gh } from "./gh.ts";

export async function commentChangePreview(gh: Gh, pullRequestNumber: number, body: string): Promise<void> {
  const comments = JSON.parse(
    await gh(["api", "--method", "GET", `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments?per_page=100`]),
  ) as { id: number; body: string }[];
  const earlierComment = comments.find((comment) => isChangePreviewComment(comment.body));
  if (earlierComment === undefined) {
    await gh([
      "api",
      "--method",
      "POST",
      `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments`,
      "-f",
      `body=${body}`,
    ]);
  } else {
    await gh([
      "api",
      "--method",
      "PATCH",
      `repos/{owner}/{repo}/issues/comments/${earlierComment.id}`,
      "-f",
      `body=${body}`,
    ]);
  }
}
