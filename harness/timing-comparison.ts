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
  baselineCommit: string;
  changeCommit: string;
  steps: StepComparison[];
  onlyInBaseline: SummarisedStep[];
  onlyInChange: SummarisedStep[];
};

type MatchableStep = TimingStep & { occurrence: number };

export function compareTimingRecords(baseline: TimingRecord, change: TimingRecord): TimingComparison {
  const baselineSteps = stepsRun(baseline);
  const changeSteps = stepsRun(change);
  const steps = changeSteps.flatMap((changeStep) => {
    const baselineStep = baselineSteps.find((each) => sameStep(each, changeStep));
    return baselineStep === undefined ? [] : [stepComparison(baselineStep, changeStep)];
  });
  return {
    baselineCommit: baseline.commit,
    changeCommit: change.commit,
    steps,
    onlyInBaseline: stepsMissingFrom(changeSteps, baselineSteps),
    onlyInChange: stepsMissingFrom(baselineSteps, changeSteps),
  };
}

function stepsRun(record: TimingRecord): MatchableStep[] {
  const run = record.steps.filter((each) => each.outcome !== "skipped");
  return run.map((each, index) => ({
    ...each,
    occurrence: run.slice(0, index).filter((earlier) => earlier.job === each.job && earlier.name === each.name).length,
  }));
}

function sameStep(one: MatchableStep, other: MatchableStep): boolean {
  return one.job === other.job && one.name === other.name && one.occurrence === other.occurrence;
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

function stepsMissingFrom(others: MatchableStep[], steps: MatchableStep[]): SummarisedStep[] {
  return steps.filter((each) => !others.some((other) => sameStep(other, each))).map(summarisedStep);
}
