import { appendFile } from "node:fs/promises";
import { gh } from "../harness/gh.ts";
import { syncBoard, type SyncTarget } from "../harness/sync-board.ts";

const [subject, number] = process.argv.slice(2).filter((argument) => argument !== "--dry-run");
const dryRun = process.argv.includes("--dry-run");

function target(): SyncTarget {
  if (subject === "all") {
    return { kind: "all" };
  }
  if ((subject === "issue" || subject === "pull-request") && Number.isInteger(Number(number))) {
    return { kind: subject, number: Number(number) };
  }
  throw new Error(
    `Syncing the board needs pull-request <number>, issue <number> or all, optionally with --dry-run, not ${process.argv.slice(2).join(" ")}`,
  );
}

const summary = await syncBoard(gh, target(), dryRun);
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}
