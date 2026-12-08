import type {
  BoardStatus,
  Card,
  DraftCard,
  IssueSnapshot,
  IssueStatus,
  Snapshot,
  StatusChange,
} from "./board-snapshot.ts";
import { boardStatus } from "./board-status.ts";
import { issueChanges } from "./issue-changes.ts";
import { issueStatusChanges } from "./issue-status.ts";

export type IssueRef = { number: number; url: string };

export type DraftRef = { draft: string; itemId: string };

export type CardRef = (IssueRef & { itemId: string | undefined }) | DraftRef;

export type PlannedChange =
  | {
      kind: "setStatus";
      subject: CardRef;
      from: BoardStatus | undefined;
      to: BoardStatus;
      lastChange: StatusChange | undefined;
    }
  | { kind: "archive"; subject: DraftRef }
  | ({ kind: "close"; reason: "completed" | "not planned" } & IssueRef)
  | ({ kind: "reopen" } & IssueRef)
  | ({ kind: "label"; label: string } & IssueRef)
  | ({ kind: "unlabel"; label: string } & IssueRef)
  | ({ kind: "comment"; body: string } & IssueRef)
  | ({ kind: "setIssueStatus"; issueId: string; from: IssueStatus | undefined; to: IssueStatus } & IssueRef);

export function planBoard(snapshot: Snapshot): PlannedChange[] {
  const settled = new Map<number, BoardStatus | undefined>();
  const changed = new Map(snapshot.issues.map((issue) => [issue.number, issueChanges(issue)]));

  const settle = (issue: IssueSnapshot): BoardStatus | undefined => {
    if (!settled.has(issue.number)) {
      settled.set(issue.number, undefined);
      settled.set(issue.number, boardStatus(issue, statusOf));
    }
    return settled.get(issue.number);
  };

  const statusOf = (number: number): BoardStatus | undefined => {
    const issue = changed.get(number)?.issue;
    return issue && (settle(issue) ?? issue.card?.status);
  };

  const planIssue = (issue: IssueSnapshot): PlannedChange[] => {
    const { issue: after, changes } = changed.get(issue.number) ?? { issue, changes: [] };
    const column = statusOf(issue.number);
    return [...changes, ...moveCard(issue, column), ...issueStatusOf(after, column)];
  };

  return [...snapshot.issues.flatMap(planIssue), ...snapshot.drafts.flatMap(planDraft)];
}

function planDraft(draft: DraftCard): PlannedChange[] {
  const subject = { draft: draft.title, itemId: draft.card.itemId };
  if (draft.card.status === "Not done") {
    return [{ kind: "archive", subject }];
  }
  return draft.card.status === undefined ? setStatus(subject, draft.card, "Backlog") : [];
}

function isAddedOnlyForFamily(issue: IssueSnapshot): boolean {
  return issue.card === undefined && issue.readForFamily;
}

function issueStatusOf(issue: IssueSnapshot, column: BoardStatus | undefined): PlannedChange[] {
  return isAddedOnlyForFamily(issue) ? [] : issueStatusChanges(issue, column);
}

function moveCard(issue: IssueSnapshot, to: BoardStatus | undefined): PlannedChange[] {
  if (isAddedOnlyForFamily(issue)) {
    return [];
  }
  const subject = { number: issue.number, url: issue.url, itemId: issue.card?.itemId };
  return setStatus(subject, issue.card, to);
}

function setStatus(subject: CardRef, card: Card | undefined, to: BoardStatus | undefined): PlannedChange[] {
  const from = card?.status;
  return to === undefined || from === to
    ? []
    : [{ kind: "setStatus", subject, from, to, lastChange: card?.lastChange }];
}
