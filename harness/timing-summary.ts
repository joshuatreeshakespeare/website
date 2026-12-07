import type { TimingRecord, TimingStep } from "./timing-record.ts";

const slowestStepCount = 5;

export type SummarisedStep = Pick<TimingStep, "name" | "job" | "durationMilliseconds">;

export type TimingSummary = {
  totalStepMilliseconds: number;
  slowestSteps: SummarisedStep[];
  failedSteps: SummarisedStep[];
};

export function timingSummary(record: TimingRecord): TimingSummary {
  const totalStepMilliseconds = record.steps.reduce((total, each) => total + each.durationMilliseconds, 0);
  const slowestSteps = record.steps
    .toSorted((first, second) => second.durationMilliseconds - first.durationMilliseconds)
    .slice(0, slowestStepCount)
    .map(summarisedStep);
  const failedSteps = record.steps.filter((each) => each.outcome === "failure").map(summarisedStep);
  return { totalStepMilliseconds, slowestSteps, failedSteps };
}

function summarisedStep({ name, job, durationMilliseconds }: TimingStep): SummarisedStep {
  return { name, job, durationMilliseconds };
}
