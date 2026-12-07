import { revives, ticketStatus, type BoardStatus, type CloseReason, type Ticket } from "./board-status.ts";
import type { Gh } from "./gh.ts";

type PullRequestState = "OPEN" | "CLOSED" | "MERGED";

export type IssueState = {
  url: string;
  state: "OPEN" | "CLOSED";
  stateReason: string | null;
  parent: { number: number } | null;
  labels: { nodes: { name: string }[] };
  subIssues: { nodes: { number: number; state: string }[] };
  closedByPullRequestsReferences: { nodes: { number: number; state: PullRequestState; isDraft: boolean }[] };
  projectItems: { nodes: { id: string; project: { number: number }; fieldValueByName: { name: string } | null }[] };
  timelineItems: { nodes: { actor: { login: string } | null; createdAt: string }[] };
};

export type Correction = {
  url: string;
  from: string | undefined;
  to: BoardStatus;
  lastChangedBy: string | undefined;
  lastChangedAt: string | undefined;
};

export type Reconciliation = { corrections: Correction[]; revived: string[] };

const repository = { owner: "joshuatreeshakespeare", name: "website" };

const board = {
  owner: "joshuatreeshakespeare",
  number: 1,
  id: "PVT_kwDOFcaLmc4Bu38y",
  statusField: "PVTSSF_lADOFcaLmc4Bu38yzhs6W00",
};

const statusOptions: Record<BoardStatus, string> = {
  "Not done": "745ee25b",
  Backlog: "2712a902",
  Ready: "cbe4a85a",
  "In progress": "4de943f8",
  "In review": "3beb01b0",
  "Ready for release": "455a1c68",
  Done: "200c43b9",
};

const issueQuery = `query($number:Int!){repository(owner:"${repository.owner}",name:"${repository.name}"){issue(number:$number){
  url state stateReason parent{number} labels(first:20){nodes{name}}
  subIssues(first:50){nodes{number state}}
  closedByPullRequestsReferences(first:20,includeClosedPrs:true){nodes{number state isDraft}}
  projectItems(first:10){nodes{id project{number} fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}
  timelineItems(last:1,itemTypes:[PROJECT_V2_ITEM_STATUS_CHANGED_EVENT]){nodes{... on ProjectV2ItemStatusChangedEvent{actor{login} createdAt}}}
}}}`;

export async function reconcile(gh: Gh, numbers: number[], dryRun: boolean): Promise<Reconciliation> {
  const reconciler = new Reconciler(gh, dryRun);
  for (const number of numbers) {
    await reconciler.ticketAndParents(number);
  }
  return reconciler.reconciliation;
}

export async function pullRequestTickets(gh: Gh, number: number): Promise<number[]> {
  const pullRequest = JSON.parse(await gh(["pr", "view", String(number), "--json", "closingIssuesReferences"])) as {
    closingIssuesReferences: { number: number }[];
  };
  return pullRequest.closingIssuesReferences.map((issue) => issue.number);
}

export async function boardTickets(gh: Gh): Promise<number[]> {
  const numbers = await gh([
    "project",
    "item-list",
    String(board.number),
    "--owner",
    board.owner,
    "--limit",
    "1000",
    "--format",
    "json",
    "--jq",
    '[.items[] | select(.content.type == "Issue") | .content.number]',
  ]);
  return JSON.parse(numbers) as number[];
}

class Reconciler {
  readonly reconciliation: Reconciliation = { corrections: [], revived: [] };
  private readonly settled = new Map<number, BoardStatus | undefined>();
  private readonly parents = new Map<number, number>();

  constructor(
    private readonly gh: Gh,
    private readonly dryRun: boolean,
  ) {}

  async ticketAndParents(number: number): Promise<void> {
    await this.ticket(number);
    for (let parent = this.parents.get(number); parent !== undefined; parent = this.parents.get(parent)) {
      await this.ticket(parent);
    }
  }

  private async ticket(number: number): Promise<BoardStatus | undefined> {
    if (this.settled.has(number)) {
      return this.settled.get(number);
    }
    this.settled.set(number, undefined);
    const issue = await readIssue(this.gh, number);
    this.rememberParent(number, issue);
    const ticket = await this.reviveIfFixed(number, issue, await this.ticketState(issue));
    const status = ticketStatus(ticket) ?? cardStatus(issue);
    await this.correct(issue, status);
    this.settled.set(number, status);
    return status;
  }

  private rememberParent(number: number, issue: IssueState): void {
    if (issue.parent !== null) {
      this.parents.set(number, issue.parent.number);
    }
  }

  private async ticketState(issue: IssueState): Promise<Ticket> {
    const openSubIssues: (BoardStatus | undefined)[] = [];
    for (const subIssue of openSubIssuesOf(issue)) {
      openSubIssues.push(await this.ticket(subIssue));
    }
    return {
      state: issue.state,
      reason: issue.state === "CLOSED" ? (issue.stateReason as CloseReason) : null,
      pullRequests: await linkedPullRequests(this.gh, issue),
      openSubIssues,
      labels: issue.labels.nodes.map((label) => label.name),
      card: cardStatus(issue),
    };
  }

  private async reviveIfFixed(number: number, issue: IssueState, ticket: Ticket): Promise<Ticket> {
    if (!revives(ticket)) {
      return ticket;
    }
    const fixes = openSubIssuesOf(issue)
      .map((subIssue) => `#${subIssue}`)
      .join(", ");
    await this.unlessDryRun(() =>
      this.gh([
        "issue",
        "reopen",
        String(number),
        "--comment",
        `Revived by ${fixes}, which fixes a defect this ticket left. The fix's pull request closes both.`,
      ]),
    );
    this.reconciliation.revived.push(issue.url);
    return { ...ticket, state: "OPEN", reason: null };
  }

  private async correct(issue: IssueState, status: BoardStatus | undefined): Promise<void> {
    const current = cardStatus(issue);
    if (status === undefined || status === current) {
      return;
    }
    await this.unlessDryRun(() => moveCard(this.gh, issue, status));
    this.reconciliation.corrections.push(correctionOf(issue, status));
  }

  private async unlessDryRun(change: () => Promise<unknown>): Promise<void> {
    if (!this.dryRun) {
      await change();
    }
  }
}

async function moveCard(gh: Gh, issue: IssueState, status: BoardStatus): Promise<void> {
  await setStatus(gh, cardId(issue) ?? (await addToBoard(gh, issue.url)), status);
}

function correctionOf(issue: IssueState, status: BoardStatus): Correction {
  const lastChange = issue.timelineItems.nodes.at(-1);
  return {
    url: issue.url,
    from: cardStatus(issue),
    to: status,
    lastChangedBy: lastChange?.actor?.login,
    lastChangedAt: lastChange?.createdAt,
  };
}

function openSubIssuesOf(issue: IssueState): number[] {
  return issue.subIssues.nodes.filter((subIssue) => subIssue.state === "OPEN").map((subIssue) => subIssue.number);
}

function card(issue: IssueState) {
  return issue.projectItems.nodes.find((item) => item.project.number === board.number);
}

function cardStatus(issue: IssueState): BoardStatus | undefined {
  return card(issue)?.fieldValueByName?.name as BoardStatus | undefined;
}

function cardId(issue: IssueState): string | undefined {
  return card(issue)?.id;
}

async function readIssue(gh: Gh, number: number): Promise<IssueState> {
  return JSON.parse(
    await gh([
      "api",
      "graphql",
      "-F",
      `number=${number}`,
      "-f",
      `query=${issueQuery}`,
      "--jq",
      ".data.repository.issue",
    ]),
  ) as IssueState;
}

async function linkedPullRequests(gh: Gh, issue: IssueState): Promise<Ticket["pullRequests"]> {
  const pullRequests: Ticket["pullRequests"] = [];
  for (const pullRequest of issue.closedByPullRequestsReferences.nodes) {
    const paths = pullRequest.state === "MERGED" ? await changedPaths(gh, pullRequest.number) : [];
    pullRequests.push({ state: pullRequest.state, draft: pullRequest.isDraft, paths });
  }
  return pullRequests;
}

async function changedPaths(gh: Gh, number: number): Promise<string[]> {
  const paths = await gh([
    "api",
    "--paginate",
    `repos/${repository.owner}/${repository.name}/pulls/${number}/files`,
    "--jq",
    ".[].filename",
  ]);
  return paths.trim().split("\n");
}

async function addToBoard(gh: Gh, url: string): Promise<string> {
  const item = await gh([
    "project",
    "item-add",
    String(board.number),
    "--owner",
    board.owner,
    "--url",
    url,
    "--format",
    "json",
    "--jq",
    ".id",
  ]);
  return item.trim();
}

async function setStatus(gh: Gh, item: string, status: BoardStatus): Promise<void> {
  await gh([
    "project",
    "item-edit",
    "--project-id",
    board.id,
    "--field-id",
    board.statusField,
    "--id",
    item,
    "--single-select-option-id",
    statusOptions[status],
  ]);
}
