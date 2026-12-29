import { describe, expect, test } from "bun:test";
import { openOrCommentOnIssue } from "./open-or-comment-on-issue.ts";

const issue = { title: "The weekly full matrix of site tests failed on main", body: "Run 20012345678 failed." };

function standInGh(openIssues: { number: number; title: string }[] = []) {
  const commands: string[] = [];
  const gh = async (args: string[]) => {
    commands.push(`gh ${args.join(" ")}`);
    return args[1] === "list"
      ? JSON.stringify(openIssues)
      : "https://github.com/joshuatreeshakespeare/website/issues/120\n";
  };
  return { gh, commands };
}

describe("openOrCommentOnIssue", () => {
  test("opens the issue when none with its title is open", async () => {
    const { gh, commands } = standInGh();

    await openOrCommentOnIssue(issue, gh);

    expect(commands.slice(-1)).toEqual([
      "gh issue create --title The weekly full matrix of site tests failed on main --body Run 20012345678 failed.",
    ]);
  });

  test("comments on the open issue with its title instead of opening another", async () => {
    const { gh, commands } = standInGh([
      { number: 118, title: "The weekly full matrix of site tests failed on main in WebKit" },
      { number: 120, title: "The weekly full matrix of site tests failed on main" },
    ]);

    await openOrCommentOnIssue(issue, gh);

    expect(commands.slice(-1)).toEqual(["gh issue comment 120 --body Run 20012345678 failed."]);
  });
});
