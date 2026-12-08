import type { CardRef, PlannedChange } from "./plan-board.ts";

export function boardSummary(changes: PlannedChange[], dryRun: boolean): string {
  const verb = dryRun ? "Would" : "Did";
  const heading = `### Sync the board: ${changes.length} change(s)${dryRun ? " (dry run)" : ""}`;
  return [heading, ...changes.map((change) => `- ${verb} ${describe(change)}`)].join("\n");
}

type Move = Extract<PlannedChange, { kind: "setStatus" }>;

const describers: { [Kind in PlannedChange["kind"]]: (change: Extract<PlannedChange, { kind: Kind }>) => string } = {
  archive: (change) => `archive draft "${change.subject.draft}"`,
  reopen: (change) => `reopen ${change.url}`,
  close: (change) => `close ${change.url} as ${change.reason}`,
  label: (change) => `label ${change.url} ${change.label}`,
  unlabel: (change) => `remove the ${change.label} label from ${change.url}`,
  comment: (change) => `comment on ${change.url}: ${change.body}`,
  setIssueStatus: (change) => `set the issue status of ${change.url}: ${change.from ?? "no status"} → ${change.to}`,
  setStatus: (change) => `move ${nameOf(change.subject)}: ${movedFrom(change)} → ${change.to}${lastSet(change)}`,
};

function describe(change: PlannedChange): string {
  return (describers[change.kind] as (change: PlannedChange) => string)(change);
}

function movedFrom(change: Move): string {
  return isOffBoard(change.subject) ? "not on the board" : (change.from ?? "no Status");
}

function isOffBoard(subject: CardRef): boolean {
  return "itemId" in subject && subject.itemId === undefined;
}

function nameOf(subject: CardRef): string {
  return "draft" in subject ? `draft "${subject.draft}"` : subject.url;
}

function lastSet(change: Move): string {
  if (change.lastChange === undefined) {
    return "";
  }
  return `, last set by ${change.lastChange.actor ?? "someone unknown"} at ${change.lastChange.at}`;
}
