import type { Correction, Reconciliation } from "./sync-board.ts";

export function boardSummary({ corrections, revived }: Reconciliation, dryRun: boolean): string {
  const verb = dryRun ? "Would" : "Did";
  const heading = `### Sync the board: ${corrections.length} correction(s)${dryRun ? " (dry run)" : ""}`;
  return [
    heading,
    ...revived.map((url) => `- ${verb} reopen ${url}`),
    ...corrections.map((correction) => moveLine(verb, correction)),
  ].join("\n");
}

function moveLine(verb: string, correction: Correction): string {
  const from = correction.from ?? "not on the board";
  return `- ${verb} move ${correction.url}: ${from} → ${correction.to}${lastSet(correction)}`;
}

function lastSet(correction: Correction): string {
  return correction.lastChangedBy === undefined
    ? ""
    : `, last set by ${correction.lastChangedBy} at ${correction.lastChangedAt}`;
}
