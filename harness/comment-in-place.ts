import type { Gh } from "./gh.ts";

export type IssueComment = { id: number; body: string };

export type CommentRequest = { method: "POST" | "PATCH"; path: string };

export function chooseCommentRequest(
  comments: readonly IssueComment[],
  pullRequestNumber: number,
  isEarlierComment: (body: string) => boolean,
): CommentRequest {
  const earlierComment = comments.find((comment) => isEarlierComment(comment.body));
  return earlierComment === undefined
    ? { method: "POST", path: `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments` }
    : { method: "PATCH", path: `repos/{owner}/{repo}/issues/comments/${earlierComment.id}` };
}

export async function commentInPlace(
  gh: Gh,
  pullRequestNumber: number,
  body: string,
  isEarlierComment: (body: string) => boolean,
): Promise<void> {
  const comments = JSON.parse(
    await gh(["api", "--method", "GET", `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments?per_page=100`]),
  ) as IssueComment[];
  const { method, path } = chooseCommentRequest(comments, pullRequestNumber, isEarlierComment);
  await gh(["api", "--method", method, path, "-f", `body=${body}`]);
}
