import { appendFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readBaselineRun } from "../harness/baseline-run.ts";
import { gh } from "../harness/gh.ts";
import { formatPerformanceChangeReport } from "../harness/performance-change-report.ts";
import { compareTimingRecords, type TimingComparison } from "../harness/timing-comparison.ts";
import type { TimingRecord } from "../harness/timing-record.ts";

const runId = process.env.GITHUB_RUN_ID;
if (runId === undefined)
  throw new Error("The Performance-change report compares the run GITHUB_RUN_ID names, and it isn't set");

const readRecord = async (path: string) => (await Bun.file(path).json()) as TimingRecord;

async function downloadBaselineRecord(baselineRun: number): Promise<TimingRecord> {
  const folder = await mkdtemp(join(tmpdir(), "baseline-timings-"));
  await gh(["run", "download", String(baselineRun), "--name", "timings", "--dir", folder]);
  return readRecord(join(folder, `ci-${baselineRun}.json`));
}

const change = await readRecord(`.timings/ci-${runId}.json`);
const baselineRun = await readBaselineRun(gh);
const comparison: TimingComparison | "no baseline" =
  baselineRun === undefined ? "no baseline" : compareTimingRecords(await downloadBaselineRecord(baselineRun), change);
const report = formatPerformanceChangeReport(comparison);
console.log(report);
await Bun.write("performance-change-report/performance-change-report.md", report);
if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
}
