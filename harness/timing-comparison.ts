import type { TimingRecord, TimingStep } from "./timing-record.ts";
import { summarisedStep, type SummarisedStep } from "./timing-summary.ts";

export type StepComparison = {
  name: string;
  job: string;
  baselineMilliseconds: number;
  changeMilliseconds: number;
  differenceMilliseconds: number;
};

export type TimingComparison = {
  steps: StepComparison[];
  onlyInBaseline: SummarisedStep[];
  onlyInChange: SummarisedStep[];
};

export function compareTimingRecords(baseline: TimingRecord, change: TimingRecord): TimingComparison {
  const steps = change.steps.flatMap((changeStep) => {
    const baselineStep = baseline.steps.find((each) => sameStep(each, changeStep));
    return baselineStep === undefined ? [] : [stepComparison(baselineStep, changeStep)];
  });
  return {
    steps,
    onlyInBaseline: stepsMissingFrom(change.steps, baseline.steps),
    onlyInChange: stepsMissingFrom(baseline.steps, change.steps),
  };
}

function sameStep(one: TimingStep, other: TimingStep): boolean {
  return one.job === other.job && one.name === other.name;
}

function stepComparison(baselineStep: TimingStep, changeStep: TimingStep): StepComparison {
  return {
    name: changeStep.name,
    job: changeStep.job,
    baselineMilliseconds: baselineStep.durationMilliseconds,
    changeMilliseconds: changeStep.durationMilliseconds,
    differenceMilliseconds: changeStep.durationMilliseconds - baselineStep.durationMilliseconds,
  };
}

function stepsMissingFrom(others: TimingStep[], steps: TimingStep[]): SummarisedStep[] {
  return steps.filter((each) => !others.some((other) => sameStep(other, each))).map(summarisedStep);
}
