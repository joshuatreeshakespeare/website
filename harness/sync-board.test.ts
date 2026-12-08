import { describe, expect, test } from "bun:test";
import { issueUrl } from "./board-snapshot-fixtures.ts";
import { syncBoard } from "./sync-board.ts";

type Raw = Record<string, unknown>;

function rawIssue(number: number, overrides: Raw = {}): Raw {
  return {
    number,
    id: `I_${number}`,
    url: issueUrl(number),
    updatedAt: "2026-12-07T01:00:00Z",
    lastEditedAt: null,
    status: null,
    timeline: { updatedAt: "2026-12-07T01:00:00Z" },
    state: "OPEN",
    stateReason: null,
    closedAt: null,
    parent: null,
    labels: { nodes: [{ name: "ready-for-agent" }] },
    subIssues: { nodes: [] },
    closedByPullRequestsReferences: { nodes: [] },
    projectItems: { nodes: [rawCard(number, "Ready")] },
    statusChanges: {
      nodes: [
        { actor: { login: "github-project-automation" }, createdAt: "2026-12-07T01:37:27Z", project: { number: 1 } },
      ],
    },
    stateChanges: { nodes: [] },
    labelEvents: { nodes: [] },
    ...overrides,
  };
}

const rawCard = (number: number, status: string) => ({
  id: `PVTI_${number}`,
  project: { number: 1 },
  fieldValueByName: { name: status },
});

const draftPullRequest = { nodes: [{ number: 64, state: "OPEN", isDraft: true, closedAt: null }] };

const issueRead = /^gh api graphql -F number=(\d+)/;

function standInGh(issues: Raw[], files: Record<number, string[]> = {}, answers: Record<string, string> = {}) {
  const commands: string[] = [];
  const respond = (command: string) => {
    const read = issueRead.exec(command);
    const paths = /pulls\/(\d+)\/files/.exec(command);
    if (read) {
      return JSON.stringify(issues.find((each) => each.number === Number(read[1])));
    }
    return paths ? `${(files[Number(paths[1])] ?? []).join("\n")}\n` : undefined;
  };
  const gh = async (args: string[]) => {
    const command = `gh ${args.join(" ")}`;
    commands.push(command);
    return respond(command) ?? answerTo(command, answers);
  };
  const starting = (start: string) => commands.filter((command) => command.startsWith(start));
  return { gh, commands, starting };
}

const planningStatusesRead = "gh api graphql -f query=query{repository";

const answerTo = (command: string, answers: Record<string, string>) =>
  Object.entries(answers).find(([start]) => command.startsWith(start))?.[1] ??
  (command.startsWith(planningStatusesRead) ? "null" : "");

const issueStatusNames = ["Backlog", "Todo", "In progress", "In review", "Done", "Not planned", "Duplicate"];
const withIssueStatuses = {
  [planningStatusesRead]: JSON.stringify({ nodes: issueStatusNames.map((name) => ({ id: `IS_${name}`, name })) }),
};

const issueTarget = (number: number) => ({ kind: "issue" as const, number });

function moveTo(item: string, option: string) {
  return `gh project item-edit --project-id PVT_kwDOFcaLmc4Bu38y --field-id PVTSSF_lADOFcaLmc4Bu38yzhs6W00 --id ${item} --single-select-option-id ${option}`;
}

describe("syncBoard reading", () => {
  test("reads the ticket's state from GitHub", async () => {
    const { gh, commands } = standInGh([rawIssue(63)]);

    await syncBoard(gh, issueTarget(63), false);

    expect(commands).toContainEqual(expect.stringContaining("gh api graphql -F number=63 -f query="));
  });

  test("reads each ticket once", async () => {
    const parent = rawIssue(62, { subIssues: { nodes: [{ number: 65, state: "OPEN" }] } });
    const { gh, starting } = standInGh([parent, rawIssue(65, { parent: { number: 62 } })]);

    await syncBoard(gh, issueTarget(65), false);

    expect(starting("gh api graphql -F").map((command) => issueRead.exec(command)?.[1])).toEqual(["65", "62"]);
  });

  test("reads the changed paths of merged pull requests only", async () => {
    const { gh, starting } = standInGh([
      rawIssue(63, {
        state: "CLOSED",
        stateReason: "COMPLETED",
        closedByPullRequestsReferences: {
          nodes: [
            { number: 64, state: "CLOSED", isDraft: false, closedAt: null },
            { number: 66, state: "MERGED", isDraft: false, closedAt: null },
          ],
        },
      }),
    ]);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh api --paginate")).toEqual([
      "gh api --paginate repos/joshuatreeshakespeare/website/pulls/66/files --jq .[].filename",
    ]);
  });

  test("reads every issue on the board for a sweep", async () => {
    const items = {
      items: [
        {
          id: "PVTI_1",
          status: "Ready",
          content: { type: "Issue", number: 1, repository: "joshuatreeshakespeare/website" },
        },
        {
          id: "PVTI_2",
          status: "Ready",
          content: { type: "Issue", number: 2, repository: "joshuatreeshakespeare/other" },
        },
      ],
    };
    const { gh, starting } = standInGh([rawIssue(1)], {}, { "gh project item-list": JSON.stringify(items) });

    await syncBoard(gh, { kind: "all" }, true);

    expect(starting("gh api graphql -F").map((command) => issueRead.exec(command)?.[1])).toEqual(["1"]);
  });

  test("reads the tickets a pull request closes", async () => {
    const answers = { "gh pr view 64": JSON.stringify({ closingIssuesReferences: [{ number: 63 }] }) };
    const { gh, starting } = standInGh([rawIssue(63)], {}, answers);

    await syncBoard(gh, { kind: "pull-request", number: 64 }, true);

    expect(starting("gh api graphql -F").map((command) => issueRead.exec(command)?.[1])).toEqual(["63"]);
  });

  test("fails loudly when GitHub sends a ticket in a shape it doesn't know", async () => {
    const { gh } = standInGh([rawIssue(63, { state: "SIDEWAYS" })]);

    const sync = syncBoard(gh, issueTarget(63), false);

    expect(sync).rejects.toThrow();
  });
});

describe("syncBoard applying", () => {
  test("sets an open ticket's issue status to match its card", async () => {
    const { gh, starting } = standInGh([rawIssue(63, { status: { name: "Backlog" } })], {}, withIssueStatuses);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh api graphql -f query=mutation")).toEqual([
      expect.stringMatching(
        /setIssueStatus\(input:\{issueId:\$issueId,statusId:\$statusId\}\).* -f issueId=I_63 -f statusId=IS_Todo$/s,
      ),
    ]);
  });

  test("leaves issue statuses alone in a repo that has none", async () => {
    const { gh, starting } = standInGh([rawIssue(63, { status: { name: "Backlog" } })]);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh api graphql -f query=mutation")).toEqual([]);
  });

  test("closes as not planned a ticket whose card a person dragged to Not done", async () => {
    const dragged = { actor: { login: "IanDCarroll" }, createdAt: "2026-12-07T03:00:00Z", project: { number: 1 } };
    const { gh, starting } = standInGh([
      rawIssue(63, {
        projectItems: { nodes: [rawCard(63, "Not done")] },
        statusChanges: { nodes: [dragged] },
      }),
    ]);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh issue close")).toEqual([
      "gh issue close 63 --repo joshuatreeshakespeare/website --reason not planned",
    ]);
  });

  test("revives a closed ticket whose card a person dragged out of Not done", async () => {
    const dragged = { actor: { login: "IanDCarroll" }, createdAt: "2026-12-07T03:00:00Z", project: { number: 1 } };
    const { gh, starting } = standInGh([
      rawIssue(63, {
        state: "CLOSED",
        stateReason: "NOT_PLANNED",
        closedAt: "2026-12-07T01:00:00Z",
        projectItems: { nodes: [rawCard(63, "Ready")] },
        statusChanges: { nodes: [dragged] },
      }),
    ]);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh issue")).toEqual([
      "gh issue reopen 63 --repo joshuatreeshakespeare/website",
      "gh issue edit 63 --repo joshuatreeshakespeare/website --add-label revived",
      "gh issue comment 63 --repo joshuatreeshakespeare/website --body Revived by @IanDCarroll",
    ]);
  });

  test("takes the revived label off a ticket before adding it again", async () => {
    const dragged = { actor: { login: "IanDCarroll" }, createdAt: "2026-12-07T03:00:00Z", project: { number: 1 } };
    const { gh, starting } = standInGh([
      rawIssue(63, {
        state: "CLOSED",
        stateReason: "NOT_PLANNED",
        closedAt: "2026-12-07T01:00:00Z",
        labels: { nodes: [{ name: "ready-for-agent" }, { name: "revived" }] },
        labelEvents: { nodes: [{ createdAt: "2026-12-06T00:00:00Z", label: { name: "revived" } }] },
        projectItems: { nodes: [rawCard(63, "Ready")] },
        statusChanges: { nodes: [dragged] },
      }),
    ]);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh issue edit")).toEqual([
      "gh issue edit 63 --repo joshuatreeshakespeare/website --remove-label revived",
      "gh issue edit 63 --repo joshuatreeshakespeare/website --add-label revived",
    ]);
  });

  test("archives a draft card a person dragged to Not done", async () => {
    const items = { items: [{ id: "PVTI_9", status: "Not done", content: { type: "DraftIssue", title: "Idea" } }] };
    const { gh, starting } = standInGh([], {}, { "gh project item-list": JSON.stringify(items) });

    await syncBoard(gh, { kind: "all" }, false);

    expect(starting("gh project item-archive")).toEqual([
      "gh project item-archive 1 --owner joshuatreeshakespeare --id PVTI_9",
    ]);
  });

  test("moves a card whose Status differs from the ticket's state", async () => {
    const { gh, starting } = standInGh([rawIssue(63, { closedByPullRequestsReferences: draftPullRequest })]);

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_63", "4de943f8")]);
  });

  test("applies nothing when the board is already right", async () => {
    const { gh, commands } = standInGh([rawIssue(63)]);

    await syncBoard(gh, issueTarget(63), false);

    expect(commands.filter((command) => !command.startsWith("gh api graphql"))).toEqual([]);
  });

  test("adds a ticket that isn't on the board before moving its card", async () => {
    const { gh, starting } = standInGh(
      [rawIssue(63, { projectItems: { nodes: [] } })],
      {},
      { "gh project item-add": "PVTI_new\n" },
    );

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh project item")).toEqual([
      `gh project item-add 1 --owner joshuatreeshakespeare --url ${issueUrl(63)} --format json --jq .id`,
      moveTo("PVTI_new", "cbe4a85a"),
    ]);
  });

  test("decides between Ready for release and Done by the merge's changed paths", async () => {
    const { gh, starting } = standInGh(
      [
        rawIssue(63, {
          state: "CLOSED",
          stateReason: "COMPLETED",
          closedByPullRequestsReferences: { nodes: [{ number: 66, state: "MERGED", isDraft: false, closedAt: null }] },
        }),
      ],
      { 66: ["content/_index.md"] },
    );

    await syncBoard(gh, issueTarget(63), false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_63", "455a1c68")]);
  });

  test("reopens a closed ticket with an open sub-issue, then comments naming it", async () => {
    const parent = rawIssue(62, {
      state: "CLOSED",
      stateReason: "COMPLETED",
      subIssues: { nodes: [{ number: 65, state: "OPEN" }] },
    });
    const { gh, starting } = standInGh([parent, rawIssue(65)]);

    await syncBoard(gh, issueTarget(62), false);

    expect(starting("gh issue")).toEqual([
      "gh issue reopen 62 --repo joshuatreeshakespeare/website",
      "gh issue comment 62 --repo joshuatreeshakespeare/website --body Revived because these sub-issues are still open: #65.",
    ]);
  });

  test("closes a ticket the sync reopened once its sub-issues all closed", async () => {
    const parent = rawIssue(62, {
      subIssues: { nodes: [{ number: 65, state: "CLOSED" }] },
      stateChanges: {
        nodes: [
          { __typename: "ClosedEvent", createdAt: "2026-12-07T01:00:00Z", stateReason: "COMPLETED" },
          { __typename: "ReopenedEvent", createdAt: "2026-12-07T02:00:00Z", actor: { login: "jtsc-website-board" } },
        ],
      },
    });
    const { gh, starting } = standInGh([parent]);

    await syncBoard(gh, issueTarget(62), false);

    expect(starting("gh issue")).toEqual(["gh issue close 62 --repo joshuatreeshakespeare/website --reason completed"]);
  });

  test("puts a draft card in the Backlog", async () => {
    const items = { items: [{ id: "PVTI_9", content: { type: "DraftIssue", title: "Idea" } }] };
    const { gh, starting } = standInGh([], {}, { "gh project item-list": JSON.stringify(items) });

    await syncBoard(gh, { kind: "all" }, false);

    expect(starting("gh project item-edit")).toEqual([moveTo("PVTI_9", "2712a902")]);
  });

  test("doesn't add a sub-issue read only for its parent's Status", async () => {
    const parent = rawIssue(62, { subIssues: { nodes: [{ number: 65, state: "OPEN" }] } });
    const subIssue = rawIssue(65, { projectItems: { nodes: [] } });
    const { gh, starting } = standInGh([parent, subIssue]);

    await syncBoard(gh, issueTarget(62), false);

    expect(starting("gh project item-add")).toEqual([]);
  });
});

describe("syncBoard dry run", () => {
  test("changes nothing", async () => {
    const parent = rawIssue(62, {
      state: "CLOSED",
      stateReason: "COMPLETED",
      subIssues: { nodes: [{ number: 65, state: "OPEN" }] },
    });
    const { gh, commands } = standInGh([parent, rawIssue(65, { closedByPullRequestsReferences: draftPullRequest })]);

    await syncBoard(gh, issueTarget(62), true);

    expect(commands.filter((command) => !command.startsWith("gh api graphql"))).toEqual([]);
  });

  test("reports the plan a live run applies", async () => {
    const issues = [rawIssue(63, { closedByPullRequestsReferences: draftPullRequest })];
    const dry = standInGh(issues);
    const live = standInGh(issues);

    const dryRun = await syncBoard(dry.gh, issueTarget(63), true);
    const liveRun = await syncBoard(live.gh, issueTarget(63), false);

    expect(dryRun.replaceAll("Would", "Did").replace(" (dry run)", "")).toBe(liveRun);
  });

  test("lists each move with who last set the card", async () => {
    const { gh } = standInGh([rawIssue(63, { closedByPullRequestsReferences: draftPullRequest })]);

    const summary = await syncBoard(gh, issueTarget(63), true);

    expect(summary.split("\n")[1]).toBe(
      `- Would move ${issueUrl(63)}: Ready → In progress, last set by github-project-automation at 2026-12-07T01:37:27Z`,
    );
  });
});
