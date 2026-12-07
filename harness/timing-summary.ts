import type { TimingRecord, TimingStep } from "./timing-record.ts";

const slowestStepCount = 5;

export type SummarisedStep = Pick<TimingStep, "name" | "job" | "durationMilliseconds">;

export type TimingSummary = Omit<TimingRecord, "steps"> & {
  totalStepMilliseconds: number;
  slowestSteps: SummarisedStep[];
  failedSteps: SummarisedStep[];
};

export function timingSummary({ steps, ...identity }: TimingRecord): TimingSummary {
  const totalStepMilliseconds = steps.reduce((total, each) => total + each.durationMilliseconds, 0);
  const slowestSteps = steps
    .toSorted((first, second) => second.durationMilliseconds - first.durationMilliseconds)
    .slice(0, slowestStepCount)
    .map(summarisedStep);
  const failedSteps = steps.filter((each) => each.outcome === "failure").map(summarisedStep);
  return { ...identity, totalStepMilliseconds, slowestSteps, failedSteps };
}

export function summarisedStep({ name, job, durationMilliseconds }: TimingStep): SummarisedStep {
  return { name, job, durationMilliseconds };
}
