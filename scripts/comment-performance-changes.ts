import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commentInPlace } from "../harness/comment-in-place.ts";
import { gh } from "../harness/gh.ts";
import {
  isPerformanceChangeComment,
  performanceChangeComment,
  performanceChangeReportArtifact,
  readHasPerformanceChangeReport,
} from "../harness/performance-change-comment.ts";
import { readPullRequestOfRun } from "../harness/pull-request-of-run.ts";
import { requiredEnvironment } from "../harness/required-environment.ts";

const neededBy = "Commenting the Performance-change report";

async function downloadReport(checksRun: string): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "performance-change-report-"));
  await gh(["run", "download", checksRun, "--name", performanceChangeReportArtifact, "--dir", folder]);
  const report = await Bun.file(join(folder, "performance-change-report.md")).text();
  await rm(folder, { recursive: true, force: true });
  return report;
}

const checksRun = requiredEnvironment(process.env, "CHECKS_RUN_ID", neededBy);
if (!(await readHasPerformanceChangeReport(gh, checksRun))) {
  console.log(`Checks run ${checksRun} uploaded no Performance-change report, so there is none to comment.`);
  process.exit(0);
}
const pullRequestNumber = await readPullRequestOfRun(gh, {
  owner: requiredEnvironment(process.env, "HEAD_OWNER", neededBy),
  branch: requiredEnvironment(process.env, "HEAD_BRANCH", neededBy),
  commit: requiredEnvironment(process.env, "HEAD_COMMIT", neededBy),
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
