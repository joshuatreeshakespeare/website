import { appendFile } from "node:fs/promises";
import { readBaseline } from "../harness/baseline.ts";
import { ciTimingRecordPath } from "../harness/ci-timing-record.ts";
import { git } from "../harness/git.ts";
import { formatPerformanceChangeReport } from "../harness/performance-change-report.ts";
import { readTimingRecord } from "../harness/read-timing-record.ts";
import { requiredEnvironment } from "../harness/required-environment.ts";
import { compareTimingRecords } from "../harness/timing-comparison.ts";

const runId = requiredEnvironment(process.env, "GITHUB_RUN_ID", "The Performance-change report");
const mainRef = process.argv[2];
if (mainRef === undefined) throw new Error("The Performance-change report reads the Baseline from a ref of main");

const change = await readTimingRecord(ciTimingRecordPath(runId));
const baseline = await readBaseline(git, mainRef);
const report = formatPerformanceChangeReport(
  baseline === undefined ? undefined : compareTimingRecords(baseline, change),
  change.classification,
);
console.log(report);
await Bun.write("performance-change-report/performance-change-report.md", report);
if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
}
