import type { Gh } from "./gh.ts";

export type IssueComment = { id: number; body: string; user: { type: string } };

export type CommentRequest = { method: "POST" | "PATCH"; path: string };

export function chooseCommentRequest(
  comments: readonly IssueComment[],
  pullRequestNumber: number,
  isEarlierComment: (body: string) => boolean,
): CommentRequest {
  const earlierComment = comments.find((comment) => comment.user.type === "Bot" && isEarlierComment(comment.body));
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
  const output = await gh([
    "api",
    "--method",
    "GET",
    "--paginate",
    `repos/{owner}/{repo}/issues/${pullRequestNumber}/comments?per_page=100`,
    "--jq",
    ".[] | {id, body, user: {type: .user.type}}",
  ]);
  const comments = output
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as IssueComment);
  const { method, path } = chooseCommentRequest(comments, pullRequestNumber, isEarlierComment);
  await gh(["api", "--method", method, path, "-f", `body=${body}`]);
}
