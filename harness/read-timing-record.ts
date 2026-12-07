import type { TimingRecord } from "./timing-record.ts";

export async function readTimingRecord(path: string): Promise<TimingRecord> {
  return (await Bun.file(path).json()) as TimingRecord;
}
