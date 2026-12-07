import { appendFile } from "node:fs/promises";
import { boardSummary } from "../harness/board-summary.ts";
import { gh } from "../harness/gh.ts";
import { boardTickets, pullRequestTickets, reconcile } from "../harness/sync-board.ts";

const [subject, number] = process.argv.slice(2).filter((argument) => argument !== "--dry-run");
const dryRun = process.argv.includes("--dry-run");

const tickets: Record<string, () => Promise<number[]>> = {
  "pull-request": () => pullRequestTickets(gh, Number(number)),
  issue: async () => [Number(number)],
  all: () => boardTickets(gh),
};

const findTickets = subject === undefined ? undefined : tickets[subject];
if (findTickets === undefined || (subject !== "all" && !Number.isInteger(Number(number)))) {
  throw new Error(
    `Syncing the board needs pull-request <number>, issue <number> or all, optionally with --dry-run, not ${process.argv.slice(2).join(" ")}`,
  );
}

const summary = boardSummary(await reconcile(gh, await findTickets(), dryRun), dryRun);
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}
