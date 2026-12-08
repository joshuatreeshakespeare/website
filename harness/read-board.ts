import { z } from "zod";
import { board, repository, repositorySlug, revivedLabel } from "./board-constants.ts";
import {
  boardStatuses,
  issueStatuses,
  type BoardStatus,
  type Card,
  type DraftCard,
  type IssueSnapshot,
  type IssueStatus,
  type LinkedPullRequest,
  type Reopening,
  type StatusChange,
} from "./board-snapshot.ts";
import { byPerson, openSubIssues } from "./board-status.ts";
import type { Gh } from "./gh.ts";

const ItemListSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      status: z.string().optional(),
      content: z.object({
        type: z.string(),
        number: z.number().optional(),
        repository: z.string().optional(),
        title: z.string().optional(),
      }),
    }),
  ),
});

export async function readBoardItems(gh: Gh): Promise<{ issues: number[]; drafts: DraftCard[] }> {
  const { items } = ItemListSchema.parse(
    JSON.parse(
      await gh([
        "project",
        "item-list",
        String(board.number),
        "--owner",
        repository.owner,
        "--limit",
        "1000",
        "--format",
        "json",
      ]),
    ),
  );
  return {
    issues: items.flatMap((item) =>
      item.content.type === "Issue" && item.content.repository === repositorySlug && item.content.number
        ? [item.content.number]
        : [],
    ),
    drafts: items
      .filter((item) => item.content.type === "DraftIssue")
      .map((item) => ({
        title: item.content.title ?? "",
        card: { itemId: item.id, status: asStatus(item.status), lastChange: undefined, lastSyncAt: undefined },
      })),
  };
}

const PullRequestSchema = z.object({ closingIssuesReferences: z.array(z.object({ number: z.number() })) });

export async function readPullRequestIssues(gh: Gh, number: number): Promise<number[]> {
  const pullRequest = PullRequestSchema.parse(
    JSON.parse(await gh(["pr", "view", String(number), "--repo", repositorySlug, "--json", "closingIssuesReferences"])),
  );
  return pullRequest.closingIssuesReferences.map((issue) => issue.number);
}

const IssueSchema = z.object({
  number: z.number(),
  id: z.string(),
  url: z.string(),
  updatedAt: z.string(),
  lastEditedAt: z.string().nullable(),
  status: z.object({ name: z.string() }).nullable(),
  timeline: z.object({ updatedAt: z.string() }),
  state: z.enum(["OPEN", "CLOSED"]),
  stateReason: z.string().nullable(),
  closedAt: z.string().nullable(),
  parent: z.object({ number: z.number() }).nullable(),
  labels: z.object({ nodes: z.array(z.object({ name: z.string() })) }),
  subIssues: z.object({
    nodes: z.array(z.object({ number: z.number(), state: z.enum(["OPEN", "CLOSED"]) })),
  }),
  closedByPullRequestsReferences: z.object({
    nodes: z.array(
      z.object({
        number: z.number(),
        state: z.enum(["OPEN", "CLOSED", "MERGED"]),
        isDraft: z.boolean(),
        closedAt: z.string().nullable(),
      }),
    ),
  }),
  projectItems: z.object({
    nodes: z.array(
      z.object({
        id: z.string(),
        project: z.object({ number: z.number() }),
        fieldValueByName: z.object({ name: z.string().optional() }).nullable(),
      }),
    ),
  }),
  statusChanges: z.object({
    nodes: z.array(
      z.object({
        actor: z.object({ login: z.string() }).nullable(),
        createdAt: z.string(),
        project: z.object({ number: z.number() }).nullable(),
      }),
    ),
  }),
  stateChanges: z.object({
    nodes: z.array(
      z.discriminatedUnion("__typename", [
        z.object({
          __typename: z.literal("ClosedEvent"),
          createdAt: z.string(),
          stateReason: z.string().nullable(),
          closer: z.object({ __typename: z.string() }).nullable().optional(),
        }),
        z.object({
          __typename: z.literal("ReopenedEvent"),
          createdAt: z.string(),
          actor: z.object({ login: z.string() }).nullable(),
        }),
      ]),
    ),
  }),
  labelEvents: z.object({
    nodes: z.array(z.object({ createdAt: z.string(), label: z.object({ name: z.string() }) })),
  }),
});

type RawIssue = z.infer<typeof IssueSchema>;

const issueQuery = `query($number:Int!){repository(owner:"${repository.owner}",name:"${repository.name}"){issue(number:$number){
  number id url updatedAt lastEditedAt status{name} timeline:timelineItems(last:1){updatedAt}
  state stateReason closedAt parent{number} labels(first:50){nodes{name}}
  subIssues(first:100){nodes{number state}}
  closedByPullRequestsReferences(first:50,includeClosedPrs:true){nodes{number state isDraft closedAt}}
  projectItems(first:20){nodes{id project{number} fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}
  statusChanges:timelineItems(last:50,itemTypes:[PROJECT_V2_ITEM_STATUS_CHANGED_EVENT]){nodes{... on ProjectV2ItemStatusChangedEvent{actor{login} createdAt project{number}}}}
  stateChanges:timelineItems(last:20,itemTypes:[CLOSED_EVENT,REOPENED_EVENT]){nodes{__typename
    ... on ClosedEvent{createdAt stateReason closer{__typename}} ... on ReopenedEvent{createdAt actor{login}}}}
  labelEvents:timelineItems(last:100,itemTypes:[LABELED_EVENT]){nodes{... on LabeledEvent{createdAt label{name}}}}
}}}`;

export async function readIssues(
  gh: Gh,
  numbers: number[],
  issueStatusIds: IssueStatusIds | undefined,
): Promise<IssueSnapshot[]> {
  const read = new Map<number, IssueSnapshot>();
  const readFrom = async (start: number[], readForFamily: boolean, next: (issue: IssueSnapshot) => number[]) => {
    const queue = [...start];
    for (let number = queue.shift(); number !== undefined; number = queue.shift()) {
      if (read.has(number)) {
        continue;
      }
      const issue = await snapshotOf(gh, await readIssue(gh, number), readForFamily, issueStatusIds !== undefined);
      read.set(number, issue);
      queue.push(...next(issue));
    }
  };
  await readFrom(numbers, false, (issue) => (issue.parent === null ? [] : [issue.parent]));
  await readFrom([...read.values()].flatMap(openSubIssues), true, openSubIssues);
  return [...read.values()];
}

async function readIssue(gh: Gh, number: number): Promise<RawIssue> {
  return IssueSchema.parse(
    JSON.parse(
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
    ),
  );
}

async function snapshotOf(
  gh: Gh,
  issue: RawIssue,
  readForFamily: boolean,
  hasIssueStatuses: boolean,
): Promise<IssueSnapshot> {
  const lastReopen = lastReopenOf(issue);
  return {
    id: issue.id,
    closedAt: issue.closedAt,
    revivedAt: revivedAtOf(issue),
    issueStatus: hasIssueStatuses
      ? {
          name: issueStatuses.find((status) => status === issue.status?.name),
          changedAt: issueStatusChangedAt(issue, lastReopen),
        }
      : undefined,
    number: issue.number,
    url: issue.url,
    state: issue.state,
    stateReason: issue.stateReason,
    labels: issue.labels.nodes.map((label) => label.name),
    parent: issue.parent?.number ?? null,
    subIssues: issue.subIssues.nodes,
    pullRequests: await linkedPullRequests(gh, issue),
    lastReopen,
    readForFamily,
    card: cardOf(issue),
  };
}

async function linkedPullRequests(gh: Gh, issue: RawIssue): Promise<LinkedPullRequest[]> {
  const pullRequests: LinkedPullRequest[] = [];
  for (const { number, state, isDraft, closedAt } of issue.closedByPullRequestsReferences.nodes) {
    pullRequests.push({
      number,
      state,
      isDraft,
      closedAt,
      paths: state === "MERGED" ? await changedPaths(gh, number) : [],
    });
  }
  return pullRequests;
}

async function changedPaths(gh: Gh, number: number): Promise<string[]> {
  const paths = await gh([
    "api",
    "--paginate",
    `repos/${repositorySlug}/pulls/${number}/files`,
    "--jq",
    ".[].filename",
  ]);
  return paths.trim().split("\n");
}

function lastReopenOf(issue: RawIssue): Reopening | undefined {
  const events = issue.stateChanges.nodes;
  const index = events.findLastIndex((event) => event.__typename === "ReopenedEvent");
  const reopening = events[index];
  return reopening?.__typename === "ReopenedEvent"
    ? { actor: reopening.actor?.login, at: reopening.createdAt, closedAs: closeReasonBefore(events.slice(0, index)) }
    : undefined;
}

function closeReasonBefore(events: RawIssue["stateChanges"]["nodes"]): string | null {
  const closing = events.findLast((event) => event.__typename === "ClosedEvent");
  return closing?.__typename === "ClosedEvent" ? closing.stateReason : null;
}

function cardOf(issue: RawIssue): Card | undefined {
  const item = issue.projectItems.nodes.find((each) => each.project.number === board.number);
  if (item === undefined) {
    return undefined;
  }
  const changes: StatusChange[] = issue.statusChanges.nodes
    .filter((event) => event.project?.number === board.number)
    .map((event) => ({ actor: event.actor?.login, at: event.createdAt }));
  return {
    itemId: item.id,
    status: asStatus(item.fieldValueByName?.name),
    lastChange: changes.at(-1),
    lastSyncAt: changes.findLast((change) => change.actor !== undefined && !byPerson(change.actor))?.at,
  };
}

function revivedAtOf(issue: RawIssue): string | null {
  return issue.labelEvents.nodes.findLast((event) => event.label.name === revivedLabel)?.createdAt ?? null;
}

function issueStatusChangedAt(issue: RawIssue, lastReopen: Reopening | undefined): string | undefined {
  const times = [setAloneAt(issue), stateChangedAt(issue, lastReopen)];
  return times
    .filter((time) => time !== undefined)
    .sort()
    .at(-1);
}

function setAloneAt(issue: RawIssue): string | undefined {
  const later = [issue.timeline.updatedAt, issue.lastEditedAt].every((time) => time === null || issue.updatedAt > time);
  return later ? issue.updatedAt : undefined;
}

function stateChangedAt(issue: RawIssue, lastReopen: Reopening | undefined): string | undefined {
  if (issue.state === "OPEN") {
    return lastReopen?.at;
  }
  return closedByHand(issue) ? (issue.closedAt ?? undefined) : undefined;
}

function closedByHand(issue: RawIssue): boolean {
  const closing = issue.stateChanges.nodes.findLast((event) => event.__typename === "ClosedEvent");
  const closer = closing?.__typename === "ClosedEvent" ? closing.closer?.__typename : undefined;
  return closer !== "PullRequest" && closer !== "Commit";
}

function asStatus(name: string | undefined): BoardStatus | undefined {
  return boardStatuses.find((status) => status === name);
}

export type IssueStatusIds = Record<IssueStatus, string>;

const PlanningStatusesSchema = z.object({ nodes: z.array(z.object({ id: z.string(), name: z.string() })) }).nullable();

const planningStatusesQuery = `query{repository(owner:"${repository.owner}",name:"${repository.name}"){
  planningStatuses(first:20){nodes{id name}}
}}`;

export async function readIssueStatusIds(gh: Gh): Promise<IssueStatusIds | undefined> {
  const statuses = PlanningStatusesSchema.parse(
    JSON.parse(
      await gh(["api", "graphql", "-f", `query=${planningStatusesQuery}`, "--jq", ".data.repository.planningStatuses"]),
    ),
  );
  if (statuses === null || statuses.nodes.length === 0) {
    return undefined;
  }
  const idOf = (status: IssueStatus) => {
    const found = statuses.nodes.find((each) => each.name === status);
    if (found === undefined) {
      throw new Error(`The repo has no ${status} issue status`);
    }
    return found.id;
  };
  return Object.fromEntries(issueStatuses.map((status) => [status, idOf(status)])) as IssueStatusIds;
}
