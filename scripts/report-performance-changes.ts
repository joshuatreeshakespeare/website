import { appendFile } from "node:fs/promises";
import { readBaseline } from "../harness/baseline.ts";
import { ciTimingRecordPath } from "../harness/ci-timing-record.ts";
import { git } from "../harness/git.ts";
import { formatPerformanceChangeReport } from "../harness/performance-change-report.ts";
import { compareTimingRecords } from "../harness/timing-comparison.ts";
import type { TimingRecord } from "../harness/timing-record.ts";

const runId = process.env.GITHUB_RUN_ID;
if (runId === undefined)
  throw new Error("The Performance-change report compares the run GITHUB_RUN_ID names, and it isn't set");
const mainRef = process.argv[2];
if (mainRef === undefined) throw new Error("The Performance-change report reads the Baseline from a ref of main");

const change = (await Bun.file(ciTimingRecordPath(runId)).json()) as TimingRecord;
const baseline = await readBaseline(git, mainRef);
const report = formatPerformanceChangeReport(
  baseline === undefined ? undefined : compareTimingRecords(baseline, change),
);
console.log(report);
await Bun.write("performance-change-report/performance-change-report.md", report);
if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
}
