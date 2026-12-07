import { describe, expect, test } from "bun:test";
import { chooseCommentRequest, commentInPlace } from "./comment-in-place.ts";

const isReport = (body: string) => body.startsWith("<!-- report -->");

const pageSize = 30;

function standInGh(comments: { id: number; body: string }[]) {
  const commands: string[] = [];
  const gh = async (args: string[]) => {
    commands.push(`gh ${args.join(" ")}`);
    if (!args.includes("GET")) return "{}";
    if (!args.includes("--paginate")) return JSON.stringify(comments.slice(0, pageSize));
    return comments.map((comment) => `${JSON.stringify(comment)}\n`).join("");
  };
  return { gh, commands };
}

describe("commentInPlace", () => {
  test("sends the body to the comment of its kind already on the PR", async () => {
    const { gh, commands } = standInGh([{ id: 9, body: "<!-- report -->\nAn earlier report." }]);

    await commentInPlace(gh, 52, "<!-- report -->\nThis report.", isReport);

    expect(commands.slice(-1)).toEqual([
      "gh api --method PATCH repos/{owner}/{repo}/issues/comments/9 -f body=<!-- report -->\nThis report.",
    ]);
  });

  test("finds the comment of its kind past the first page of comments", async () => {
    const otherComments = Array.from({ length: 150 }, (_, index) => ({ id: index, body: "Looks good." }));
    const { gh, commands } = standInGh([...otherComments, { id: 999, body: "<!-- report -->\nAn earlier report." }]);

    await commentInPlace(gh, 52, "<!-- report -->\nThis report.", isReport);

    expect(commands.at(-1)).toStartWith("gh api --method PATCH repos/{owner}/{repo}/issues/comments/999 ");
  });
});

describe("chooseCommentRequest", () => {
  test("creates a comment on a PR that has none of its kind yet", () => {
    const comments = [{ id: 7, body: "Looks good." }];

    const request = chooseCommentRequest(comments, 52, isReport);

    expect(request).toEqual({
      method: "POST",
      path: "repos/{owner}/{repo}/issues/52/comments",
    });
  });

  test("updates the comment of its kind already on the PR", () => {
    const comments = [
      { id: 7, body: "Looks good." },
      { id: 9, body: "<!-- report -->\nAn earlier report." },
    ];

    const request = chooseCommentRequest(comments, 52, isReport);

    expect(request).toEqual({
      method: "PATCH",
      path: "repos/{owner}/{repo}/issues/comments/9",
    });
  });
});
