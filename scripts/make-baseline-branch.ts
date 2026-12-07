import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { baselineBranchName, baselinePath, makesBaselineBranch } from "../harness/baseline.ts";
import { ciTimingRecordPath } from "../harness/ci-timing-record.ts";
import { readChangedPaths } from "../harness/changed-paths.ts";
import { git } from "../harness/git.ts";
import { requiredEnvironment } from "../harness/required-environment.ts";

const before = process.argv[2];
if (before === undefined) throw new Error("A baseline branch reads the commit main was at before the push");
const runId = requiredEnvironment(process.env, "GITHUB_RUN_ID", "A baseline branch");

if (!makesBaselineBranch(await readChangedPaths(before, git))) {
  console.log(`The push changed only ${baselinePath}, so it makes no baseline branch.`);
  process.exit(0);
}

const branch = baselineBranchName(new Date());
await mkdir(dirname(baselinePath), { recursive: true });
await Bun.write(baselinePath, await Bun.file(ciTimingRecordPath(runId)).text());
await git(["switch", "--create", branch]);
await git(["add", baselinePath]);
await git([
  "-c",
  "user.name=github-actions[bot]",
  "-c",
  "user.email=41898282+github-actions[bot]@users.noreply.github.com",
  "commit",
  "--message",
  `Record the Baseline from checks run ${runId}`,
]);
await git(["push", "origin", branch]);
console.log(`Pushed ${baselinePath} to ${branch}.`);
