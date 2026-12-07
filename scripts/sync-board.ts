import { gh } from "../harness/gh.ts";
import { syncClosedIssue, syncPullRequest } from "../harness/sync-board.ts";

const syncs = { "pull-request": syncPullRequest, "closed-issue": syncClosedIssue };

const subject = process.argv[2];
const number = Number(process.argv[3]);
if (!(subject === "pull-request" || subject === "closed-issue") || !Number.isInteger(number)) {
  throw new Error(
    `Syncing the board needs pull-request or closed-issue and a number, not ${process.argv.slice(2).join(" ")}`,
  );
}

const moves = await syncs[subject](gh, number);
for (const move of moves) {
  console.log(`${move.issue} → ${move.status}`);
}
if (moves.length === 0) {
  console.log(`No card moved for #${number}`);
}
