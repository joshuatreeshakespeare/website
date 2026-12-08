import { board, repository, repositorySlug, statusOptions } from "./board-constants.ts";
import type { Gh } from "./gh.ts";
import type { IssueStatusIds } from "./read-board.ts";
import type { CardRef, PlannedChange } from "./plan-board.ts";

export async function applyChanges(
  gh: Gh,
  issueStatusIds: IssueStatusIds | undefined,
  changes: PlannedChange[],
): Promise<void> {
  for (const change of changes) {
    await apply(gh, issueStatusIds, change);
  }
}

type Applier<Kind extends PlannedChange["kind"]> = (
  gh: Gh,
  change: Extract<PlannedChange, { kind: Kind }>,
  issueStatusIds: IssueStatusIds | undefined,
) => Promise<unknown>;

const appliers: { [Kind in PlannedChange["kind"]]: Applier<Kind> } = {
  archive: (gh, change) =>
    gh(["project", "item-archive", String(board.number), "--owner", repository.owner, "--id", change.subject.itemId]),
  reopen: (gh, change) => gh(issueCommand("reopen", change.number)),
  close: (gh, change) => gh(issueCommand("close", change.number, "--reason", change.reason)),
  label: (gh, change) => gh(issueCommand("edit", change.number, "--add-label", change.label)),
  unlabel: (gh, change) => gh(issueCommand("edit", change.number, "--remove-label", change.label)),
  comment: (gh, change) => gh(issueCommand("comment", change.number, "--body", change.body)),
  setStatus,
  setIssueStatus,
};

async function apply(gh: Gh, issueStatusIds: IssueStatusIds | undefined, change: PlannedChange): Promise<void> {
  await (appliers[change.kind] as Applier<PlannedChange["kind"]>)(gh, change, issueStatusIds);
}

const setIssueStatusMutation =
  "mutation($issueId:ID!,$statusId:ID!){setIssueStatus(input:{issueId:$issueId,statusId:$statusId}){issue{number}}}";

async function setIssueStatus(
  gh: Gh,
  change: Extract<PlannedChange, { kind: "setIssueStatus" }>,
  issueStatusIds: IssueStatusIds | undefined,
): Promise<void> {
  const statusId = issueStatusIds?.[change.to];
  if (statusId === undefined) {
    throw new Error(`The repo has no ${change.to} issue status to set on ${change.url}`);
  }
  await gh([
    "api",
    "graphql",
    "-f",
    `query=${setIssueStatusMutation}`,
    "-f",
    `issueId=${change.issueId}`,
    "-f",
    `statusId=${statusId}`,
  ]);
}

async function setStatus(gh: Gh, change: Extract<PlannedChange, { kind: "setStatus" }>): Promise<void> {
  await gh([
    "project",
    "item-edit",
    "--project-id",
    board.id,
    "--field-id",
    board.statusField,
    "--id",
    await itemIdOf(gh, change.subject),
    "--single-select-option-id",
    statusOptions[change.to],
  ]);
}

async function itemIdOf(gh: Gh, subject: CardRef): Promise<string> {
  if ("draft" in subject) {
    return subject.itemId;
  }
  return subject.itemId ?? (await addToBoard(gh, subject.url));
}

function issueCommand(verb: string, number: number, ...rest: string[]): string[] {
  return ["issue", verb, String(number), "--repo", repositorySlug, ...rest];
}

async function addToBoard(gh: Gh, url: string): Promise<string> {
  const item = await gh([
    "project",
    "item-add",
    String(board.number),
    "--owner",
    repository.owner,
    "--url",
    url,
    "--format",
    "json",
    "--jq",
    ".id",
  ]);
  return item.trim();
}
