import { compareTimingRecords } from "../harness/timing-comparison.ts";
import type { TimingRecord } from "../harness/timing-record.ts";
import { timingSummary } from "../harness/timing-summary.ts";

const [baselinePath, changePath] = process.argv.slice(2);
if (baselinePath === undefined)
  throw new Error(
    "Name the Timing record to summarise, for example .timings/ci-47758957111.json, and a second to compare it with",
  );

const readRecord = async (file: string) => (await Bun.file(file).json()) as TimingRecord;
const record = await readRecord(baselinePath);
const output =
  changePath === undefined ? timingSummary(record) : compareTimingRecords(record, await readRecord(changePath));
console.log(JSON.stringify(output, null, 2));
