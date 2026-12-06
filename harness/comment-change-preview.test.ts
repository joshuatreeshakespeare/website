import { describe, expect, test } from "bun:test";
import { commentChangePreview } from "./comment-change-preview.ts";

const body = "<!-- change-preview -->\nThe Change preview of this pull request is here.\n";

function standInGh(comments: { id: number; body: string }[]) {
  const commands: string[] = [];
  const gh = async (args: string[]) => {
    commands.push(`gh ${args.join(" ")}`);
    return args.includes("GET") ? JSON.stringify(comments) : "{}";
  };
  return { gh, commands };
}

describe("commentChangePreview", () => {
  test("comments on a PR its Change preview hasn't been commented on yet", async () => {
    const { gh, commands } = standInGh([{ id: 7, body: "Looks good." }]);

    await commentChangePreview(gh, 52, body);

    expect(commands.slice(-1)).toEqual([
      `gh api --method POST repos/{owner}/{repo}/issues/52/comments -f body=${body}`,
    ]);
  });

  test("updates the comment it made on an earlier push instead of commenting again", async () => {
    const { gh, commands } = standInGh([
      { id: 7, body: "Looks good." },
      { id: 9, body: "<!-- change-preview -->\nAn earlier Change preview.\n" },
    ]);

    await commentChangePreview(gh, 52, body);

    expect(commands.slice(-1)).toEqual([
      `gh api --method PATCH repos/{owner}/{repo}/issues/comments/9 -f body=${body}`,
    ]);
  });
});
