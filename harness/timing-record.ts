import type { ChangeKind } from "./classify-change.ts";

export const timingRecordsFolder = ".timings";

export type Outcome = "success" | "failure";

export type StepOutcome = Outcome | "skipped";

export type TimingStep = {
  name: string;
  job: string;
  startedAt: string;
  durationMilliseconds: number;
  outcome: StepOutcome;
};

export type SummarisedStep = Pick<TimingStep, "name" | "job" | "durationMilliseconds">;

export type TimingRecord = {
  ranIn: "pre-commit" | "ci";
  commit: string;
  branch: string;
  classification?: ChangeKind;
  outcome: Outcome;
  steps: TimingStep[];
};

export function summarisedStep({ name, job, durationMilliseconds }: TimingStep): SummarisedStep {
  return { name, job, durationMilliseconds };
}

export function runOutcome(steps: readonly TimingStep[]): Outcome {
  return steps.some((each) => each.outcome === "failure") ? "failure" : "success";
}
