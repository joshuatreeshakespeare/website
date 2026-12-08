import { board, repository, repositorySlug, statusOptions } from "./board-constants.ts";
import type { Gh } from "./gh.ts";
import type { CardRef, PlannedChange } from "./plan-board.ts";

export async function applyChanges(gh: Gh, changes: PlannedChange[]): Promise<void> {
  for (const change of changes) {
    await apply(gh, change);
  }
}

async function apply(gh: Gh, change: PlannedChange): Promise<void> {
  switch (change.kind) {
    case "reopen":
      await gh(issueCommand("reopen", change.number));
      return;
    case "close":
      await gh(issueCommand("close", change.number, "--reason", change.reason));
      return;
    case "comment":
      await gh(issueCommand("comment", change.number, "--body", change.body));
      return;
    case "setStatus":
      await setStatus(gh, change);
  }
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
