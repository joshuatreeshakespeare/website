import type { TimingRecord, TimingStep } from "./timing-record.ts";

const slowestStepCount = 5;

export type SummarisedStep = Pick<TimingStep, "name" | "job" | "durationMilliseconds">;

export type TimingSummary = {
  totalMilliseconds: number;
  slowestSteps: SummarisedStep[];
};

export function timingSummary(record: TimingRecord): TimingSummary {
  const totalMilliseconds = record.steps.reduce((total, each) => total + each.durationMilliseconds, 0);
  const slowestSteps = record.steps
    .toSorted((first, second) => second.durationMilliseconds - first.durationMilliseconds)
    .slice(0, slowestStepCount)
    .map(({ name, job, durationMilliseconds }) => ({ name, job, durationMilliseconds }));
  return { totalMilliseconds, slowestSteps };
}
