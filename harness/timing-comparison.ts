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
  const baselineSteps = stepsRun(baseline);
  const changeSteps = stepsRun(change);
  const steps = changeSteps.flatMap((changeStep) => {
    const baselineStep = baselineSteps.find((each) => sameStep(each, changeStep));
    return baselineStep === undefined ? [] : [stepComparison(baselineStep, changeStep)];
  });
  return {
    steps,
    onlyInBaseline: stepsMissingFrom(changeSteps, baselineSteps),
    onlyInChange: stepsMissingFrom(baselineSteps, changeSteps),
  };
}

function stepsRun(record: TimingRecord): TimingStep[] {
  return record.steps.filter((each) => each.outcome !== "skipped");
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
