import { describe, expect, test } from "bun:test";
import { boardTickets, pullRequestTickets, reconcile, type IssueState } from "./sync-board.ts";

const url = (number: number) => `https://github.com/joshuatreeshakespeare/website/issues/${number}`;

function issue(number: number, overrides: Partial<IssueState> = {}): IssueState {
  return {
    url: url(number),
    state: "OPEN",
    stateReason: null,
    parent: null,
    labels: { nodes: [{ name: "ready-for-agent" }] },
    subIssues: { nodes: [] },
    closedByPullRequestsReferences: { nodes: [] },
    projectItems: { nodes: [{ id: `PVTI_${number}`, project: { number: 1 }, fieldValueByName: { name: "Ready" } }] },
    timelineItems: { nodes: [{ actor: { login: "github-project-automation" }, createdAt: "2026-12-07T01:37:27Z" }] },
    ...overrides,
  };
}

const onCard = (number: number, status: string) => ({
  nodes: [{ id: `PVTI_${number}`, project: { number: 1 }, fieldValueByName: { name: status } }],
});

const draftPullRequest = { nodes: [{ number: 64, state: "OPEN" as const, isDraft: true }] };

function standInGh(issues: IssueState[], files: Record<number, string[]> = {}, answers: Record<string, string> = {}) {
  const commands: string[] = [];
  const responders: [RegExp, (number: number) => string][] = [
    [/^gh api graphql -F number=(\d+)/, (number) => JSON.stringify(issues.find((each) => each.url === url(number)))],
    [/pulls\/(\d+)\/files/, (number) => `${(files[number] ?? []).join("\n")}\n`],
  ];
  const gh = async (args: string[]) => {
    const command = `gh ${args.join(" ")}`;
    commands.push(command);
    for (const [pattern, respond] of responders) {
      const match = pattern.exec(command);
      if (match) {
        return respond(Number(match[1]));
      }
    }
    return Object.entries(answers).find(([start]) => command.startsWith(start))?.[1] ?? "";
  };
  const starting = (start: string) => commands.filter((command) => command.startsWith(start));
  return { gh, commands, starting };
}

function moveTo(item: string, option: string) {
  return `gh project item-edit --project-id PVT_kwDOFcaLmc4Bu38y --field-id PVTSSF_lADOFcaLmc4Bu38yzhs6W00 --id ${item} --single-select-option-id ${option}`;
}

describe("reconcile", () => {
  test("reads each ticket's state from GitHub", async () => {
    const { gh, commands } = standInGh([issue(63)]);

    await reconcile(gh, [63], false);

    expect(commands[0]).toStartWith("gh api graphql -F number=63 -f query=");
  });

  test("moves a card whose Status differs from the ticket's state", async () => {
    const { gh, starting } = standInGh([issue(63, { closedByPullRequestsReferences: draftPullRequest })]);

    await reconcile(gh, [63], false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_63", "4de943f8")]);
  });

  test("leaves a card whose Status already matches", async () => {
    const { gh, starting } = standInGh([
      issue(63, { closedByPullRequestsReferences: draftPullRequest, projectItems: onCard(63, "In progress") }),
    ]);

    await reconcile(gh, [63], false);

    expect(starting("gh project item-edit")).toEqual([]);
  });

  test("moves a ticket without a ready label to Backlog", async () => {
    const { gh, starting } = standInGh([issue(63, { labels: { nodes: [{ name: "needs-triage" }] } })]);

    await reconcile(gh, [63], false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_63", "2712a902")]);
  });

  test("leaves a human ticket a person has set in progress", async () => {
    const { gh, starting } = standInGh([issue(14, { projectItems: onCard(14, "In progress") })]);

    await reconcile(gh, [14], false);

    expect(starting("gh project item-edit")).toEqual([]);
  });

  test("lists each correction with who last changed the card", async () => {
    const { gh } = standInGh([
      issue(63, { closedByPullRequestsReferences: draftPullRequest, projectItems: onCard(63, "In review") }),
    ]);

    const { corrections } = await reconcile(gh, [63], false);

    expect(corrections).toEqual([
      {
        url: url(63),
        from: "In review",
        to: "In progress",
        lastChangedBy: "github-project-automation",
        lastChangedAt: "2026-12-07T01:37:27Z",
      },
    ]);
  });

  test("adds a ticket that isn't on the board before moving its card", async () => {
    const { gh, starting } = standInGh(
      [issue(63, { closedByPullRequestsReferences: draftPullRequest, projectItems: { nodes: [] } })],
      {},
      { "gh project item-add": "PVTI_new\n" },
    );

    await reconcile(gh, [63], false);

    expect(starting("gh project item")).toEqual([
      `gh project item-add 1 --owner joshuatreeshakespeare --url ${url(63)} --format json --jq .id`,
      moveTo("PVTI_new", "4de943f8"),
    ]);
  });

  test("reads the changed paths of merged pull requests only", async () => {
    const { gh, starting } = standInGh([
      issue(63, {
        state: "CLOSED",
        stateReason: "COMPLETED",
        closedByPullRequestsReferences: {
          nodes: [
            { number: 64, state: "CLOSED" as const, isDraft: false },
            { number: 66, state: "MERGED" as const, isDraft: false },
          ],
        },
      }),
    ]);

    await reconcile(gh, [63], false);

    expect(starting("gh api --paginate")).toEqual([
      "gh api --paginate repos/joshuatreeshakespeare/website/pulls/66/files --jq .[].filename",
    ]);
  });

  test("decides between Ready for release and Done by the merge's changed paths", async () => {
    const { gh, starting } = standInGh(
      [
        issue(63, {
          state: "CLOSED",
          stateReason: "COMPLETED",
          closedByPullRequestsReferences: { nodes: [{ number: 66, state: "MERGED" as const, isDraft: false }] },
        }),
      ],
      { 66: ["content/_index.md"] },
    );

    await reconcile(gh, [63], false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_63", "455a1c68")]);
  });

  test("reopens a closed ticket with an open sub-issue, naming the sub-issue", async () => {
    const { gh, starting } = standInGh([
      issue(62, { state: "CLOSED", stateReason: "COMPLETED", subIssues: { nodes: [{ number: 65, state: "OPEN" }] } }),
      issue(65),
    ]);

    await reconcile(gh, [62], false);

    expect(starting("gh issue reopen")).toEqual([
      "gh issue reopen 62 --comment Revived by #65, which fixes a defect this ticket left. The fix's pull request closes both.",
    ]);
  });

  test("follows a sub-issue's Status as this run settles it", async () => {
    const { gh, starting } = standInGh([
      issue(62, { subIssues: { nodes: [{ number: 65, state: "OPEN" }] } }),
      issue(65, { closedByPullRequestsReferences: draftPullRequest }),
    ]);

    await reconcile(gh, [62], false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_65", "4de943f8"), moveTo("PVTI_62", "4de943f8")]);
  });

  test("reconciles a ticket's parent after it", async () => {
    const { gh, starting } = standInGh([
      issue(65, { parent: { number: 62 } }),
      issue(62, { subIssues: { nodes: [{ number: 65, state: "OPEN" }] } }),
    ]);

    await reconcile(gh, [65], false);

    expect(starting("gh api graphql").map((command) => command.slice(0, 29))).toEqual([
      "gh api graphql -F number=65 -",
      "gh api graphql -F number=62 -",
    ]);
  });

  test("changes nothing in a dry run", async () => {
    const { gh, commands } = standInGh([
      issue(62, { state: "CLOSED", stateReason: "COMPLETED", subIssues: { nodes: [{ number: 65, state: "OPEN" }] } }),
      issue(65, { closedByPullRequestsReferences: draftPullRequest }),
    ]);

    await reconcile(gh, [62], true);

    expect(commands.filter((command) => /reopen|item-edit|item-add/.test(command))).toEqual([]);
  });

  test("still reports what a dry run would change", async () => {
    const { gh } = standInGh([
      issue(62, { state: "CLOSED", stateReason: "COMPLETED", subIssues: { nodes: [{ number: 65, state: "OPEN" }] } }),
      issue(65, { closedByPullRequestsReferences: draftPullRequest }),
    ]);

    const { revived, corrections } = await reconcile(gh, [62], true);

    expect({ revived, moved: corrections.map((each) => `${each.url} → ${each.to}`) }).toEqual({
      revived: [url(62)],
      moved: [`${url(65)} → In progress`, `${url(62)} → In progress`],
    });
  });
});

describe("pullRequestTickets", () => {
  test("names the tickets a pull request closes", async () => {
    const { gh } = standInGh(
      [],
      {},
      { "gh pr view 64": JSON.stringify({ closingIssuesReferences: [{ number: 63 }] }) },
    );

    const tickets = await pullRequestTickets(gh, 64);

    expect(tickets).toEqual([63]);
  });
});

describe("boardTickets", () => {
  test("names every issue on the board", async () => {
    const { gh } = standInGh([], {}, { "gh project item-list": "[1,22,63]\n" });

    const tickets = await boardTickets(gh);

    expect(tickets).toEqual([1, 22, 63]);
  });
});
