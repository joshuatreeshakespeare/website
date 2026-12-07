import type { TimingRecord, TimingStep } from "./timing-record.ts";

export type StepComparison = {
  name: string;
  job: string;
  baselineMilliseconds: number;
  changeMilliseconds: number;
  differenceMilliseconds: number;
};

export type TimingComparison = { steps: StepComparison[] };

export function compareTimingRecords(baseline: TimingRecord, change: TimingRecord): TimingComparison {
  const steps = change.steps.flatMap((changeStep) => {
    const baselineStep = baseline.steps.find((each) => sameStep(each, changeStep));
    return baselineStep === undefined ? [] : [stepComparison(baselineStep, changeStep)];
  });
  return { steps };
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
