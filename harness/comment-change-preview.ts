import { isChangePreviewComment } from "./change-preview-comment.ts";
import type { Gh } from "./gh.ts";

export async function commentChangePreview(gh: Gh, pullRequestNumber: number, body: string): Promise<void> {
  const comments = JSON.parse(
    await gh(["api", "--method", "GET", `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments?per_page=100`]),
  ) as { id: number; body: string }[];
  const earlierComment = comments.find((comment) => isChangePreviewComment(comment.body));
  const [method, path] =
    earlierComment === undefined
      ? ["POST", `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments`]
      : ["PATCH", `repos/{owner}/{repo}/issues/comments/${earlierComment.id}`];
  await gh(["api", "--method", method, path, "-f", `body=${body}`]);
}
