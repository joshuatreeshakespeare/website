import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commentInPlace } from "../harness/comment-in-place.ts";
import { gh } from "../harness/gh.ts";
import { isPerformanceChangeComment, performanceChangeComment } from "../harness/performance-change-comment.ts";
import { readPullRequestOfRun } from "../harness/pull-request-of-run.ts";

function environment(name: string): string {
  const value = process.env[name];
  if (value === undefined) throw new Error(`Commenting the Performance-change report needs ${name}, and it isn't set`);
  return value;
}

async function downloadReport(checksRun: string): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "performance-change-report-"));
  await gh(["run", "download", checksRun, "--name", "performance-change-report", "--dir", folder]);
  return Bun.file(join(folder, "performance-change-report.md")).text();
}

const checksRun = environment("CHECKS_RUN_ID");
const pullRequestNumber = await readPullRequestOfRun(gh, {
  owner: environment("HEAD_OWNER"),
  branch: environment("HEAD_BRANCH"),
  commit: environment("HEAD_COMMIT"),
});
if (pullRequestNumber === undefined) {
  console.log(
    `No open PR has checks run ${checksRun}'s commit as its head, so its Performance-change report is left out.`,
  );
} else {
  const body = performanceChangeComment(await downloadReport(checksRun));
  console.log(body);
  await commentInPlace(gh, pullRequestNumber, body, isPerformanceChangeComment);
}
