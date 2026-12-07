import type { TimingRecord } from "./timing-record.ts";

export type TimingSummary = {
  totalMilliseconds: number;
};

export function timingSummary(record: TimingRecord): TimingSummary {
  const totalMilliseconds = record.steps.reduce((total, each) => total + each.durationMilliseconds, 0);
  return { totalMilliseconds };
}
