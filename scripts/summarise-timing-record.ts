import type { TimingRecord } from "../harness/timing-record.ts";
import { timingSummary } from "../harness/timing-summary.ts";

const path = process.argv[2];
if (path === undefined)
  throw new Error("Name the Timing record to summarise, for example .timings/ci-47758957111.json");

const record = (await Bun.file(path).json()) as TimingRecord;
console.log(JSON.stringify(timingSummary(record), null, 2));
