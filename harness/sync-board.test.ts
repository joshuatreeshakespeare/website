import { describe, expect, test } from "bun:test";
import { syncClosedIssue, syncPullRequest } from "./sync-board.ts";

function standInGh(answers: Record<string, string>) {
  const commands: string[] = [];
  const gh = async (args: string[]) => {
    const command = `gh ${args.join(" ")}`;
    commands.push(command);
    return Object.entries(answers).find(([start]) => command.startsWith(start))?.[1] ?? "";
  };
  const edits = () => commands.filter((command) => command.startsWith("gh project item-edit"));
  return { gh, commands, edits };
}

const issueUrl = (number: number) => `https://github.com/joshuatreeshakespeare/website/issues/${number}`;

function moveTo(item: string, option: string) {
  return `gh project item-edit --project-id PVT_kwDOFcaLmc4Bu38y --field-id PVTSSF_lADOFcaLmc4Bu38yzhs6W00 --id ${item} --single-select-option-id ${option}`;
}

describe("syncPullRequest", () => {
  test("asks GitHub for the pull request's state and the tickets it closes", async () => {
    const { gh, commands } = standInGh({
      "gh pr view": JSON.stringify({ state: "OPEN", isDraft: true, closingIssuesReferences: [] }),
    });

    await syncPullRequest(gh, 61);

    expect(commands).toEqual(["gh pr view 61 --json state,isDraft,closingIssuesReferences"]);
  });

  test("finds each closed ticket's card by adding the ticket to the board", async () => {
    const { gh, commands } = standInGh({
      "gh pr view": JSON.stringify({ state: "OPEN", isDraft: true, closingIssuesReferences: [{ url: issueUrl(62) }] }),
    });

    await syncPullRequest(gh, 61);

    expect(commands[1]).toBe(
      `gh project item-add 1 --owner joshuatreeshakespeare --url ${issueUrl(62)} --format json --jq .id`,
    );
  });

  test("moves the cards of the tickets a draft closes to In progress", async () => {
    const { gh, edits } = standInGh({
      "gh pr view": JSON.stringify({
        state: "OPEN",
        isDraft: true,
        closingIssuesReferences: [{ url: issueUrl(62) }, { url: issueUrl(63) }],
      }),
      [`gh project item-add 1 --owner joshuatreeshakespeare --url ${issueUrl(62)}`]: "PVTI_62\n",
      [`gh project item-add 1 --owner joshuatreeshakespeare --url ${issueUrl(63)}`]: "PVTI_63\n",
    });

    await syncPullRequest(gh, 61);

    expect(edits()).toEqual([moveTo("PVTI_62", "4de943f8"), moveTo("PVTI_63", "4de943f8")]);
  });

  test("moves the cards of the tickets a ready pull request closes to In review", async () => {
    const { gh, edits } = standInGh({
      "gh pr view": JSON.stringify({ state: "OPEN", isDraft: false, closingIssuesReferences: [{ url: issueUrl(62) }] }),
      "gh project item-add": "PVTI_62\n",
    });

    await syncPullRequest(gh, 61);

    expect(edits()).toEqual([moveTo("PVTI_62", "3beb01b0")]);
  });

  test("reports each ticket it moved", async () => {
    const { gh } = standInGh({
      "gh pr view": JSON.stringify({ state: "OPEN", isDraft: false, closingIssuesReferences: [{ url: issueUrl(62) }] }),
      "gh project item-add": "PVTI_62\n",
    });

    const moved = await syncPullRequest(gh, 61);

    expect(moved).toEqual([{ issue: issueUrl(62), status: "In review" }]);
  });

  test("moves the cards of the tickets a pull request closed without merging to Not done", async () => {
    const { gh, edits } = standInGh({
      "gh pr view": JSON.stringify({
        state: "CLOSED",
        isDraft: false,
        closingIssuesReferences: [{ url: issueUrl(62) }],
      }),
      "gh project item-add": "PVTI_62\n",
    });

    await syncPullRequest(gh, 61);

    expect(edits()).toEqual([moveTo("PVTI_62", "745ee25b")]);
  });

  test("leaves the cards alone once the pull request is merged", async () => {
    const { gh, edits } = standInGh({
      "gh pr view": JSON.stringify({
        state: "MERGED",
        isDraft: false,
        closingIssuesReferences: [{ url: issueUrl(62) }],
      }),
      "gh project item-add": "PVTI_62\n",
    });

    await syncPullRequest(gh, 61);

    expect(edits()).toEqual([]);
  });
});

describe("syncClosedIssue", () => {
  test("asks GitHub why the issue closed and which pull requests closed it", async () => {
    const { gh, commands } = standInGh({
      "gh issue view": JSON.stringify({
        url: issueUrl(62),
        stateReason: "NOT_PLANNED",
        closedByPullRequestsReferences: [],
      }),
    });

    await syncClosedIssue(gh, 62);

    expect(commands[0]).toBe("gh issue view 62 --json url,stateReason,closedByPullRequestsReferences");
  });

  test("reads the changed paths of a merged pull request that closed it", async () => {
    const { gh, commands } = standInGh({
      "gh issue view": JSON.stringify({
        url: issueUrl(62),
        stateReason: "COMPLETED",
        closedByPullRequestsReferences: [{ number: 61 }],
      }),
      "gh pr view 61": JSON.stringify({ state: "MERGED" }),
    });

    await syncClosedIssue(gh, 62);

    expect(commands).toContain("gh api --paginate repos/{owner}/{repo}/pulls/61/files --jq .[].filename");
  });

  test("moves the card to Ready for release when the merge touched the site", async () => {
    const { gh, edits } = standInGh({
      "gh issue view": JSON.stringify({
        url: issueUrl(62),
        stateReason: "COMPLETED",
        closedByPullRequestsReferences: [{ number: 61 }],
      }),
      "gh pr view 61": JSON.stringify({ state: "MERGED" }),
      "gh api --paginate repos/{owner}/{repo}/pulls/61/files": "harness/gh.ts\ncontent/_index.md\n",
      "gh project item-add": "PVTI_62\n",
    });

    await syncClosedIssue(gh, 62);

    expect(edits()).toEqual([moveTo("PVTI_62", "455a1c68")]);
  });

  test("passes over a pull request that closes it but wasn't merged", async () => {
    const { gh, edits } = standInGh({
      "gh issue view": JSON.stringify({
        url: issueUrl(62),
        stateReason: "COMPLETED",
        closedByPullRequestsReferences: [{ number: 61 }],
      }),
      "gh pr view 61": JSON.stringify({ state: "OPEN" }),
      "gh api --paginate repos/{owner}/{repo}/pulls/61/files": "content/_index.md\n",
      "gh project item-add": "PVTI_62\n",
    });

    await syncClosedIssue(gh, 62);

    expect(edits()).toEqual([moveTo("PVTI_62", "200c43b9")]);
  });
});
