import { readTimingRecord } from "../harness/read-timing-record.ts";
import { compareTimingRecords } from "../harness/timing-comparison.ts";
import { timingSummary } from "../harness/timing-summary.ts";

const [recordPath, otherRecordPath] = process.argv.slice(2);
if (recordPath === undefined)
  throw new Error(
    "Name the Timing record to summarise, for example .timings/ci-47758957111.json, and a second to compare it with",
  );

const record = await readTimingRecord(recordPath);
const output =
  otherRecordPath === undefined
    ? timingSummary(record)
    : compareTimingRecords(record, await readTimingRecord(otherRecordPath));
console.log(JSON.stringify(output, null, 2));
