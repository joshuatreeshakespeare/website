import { shortCommit } from "./short-commit.ts";
import type { StepComparison, TimingComparison } from "./timing-comparison.ts";
import type { SummarisedStep } from "./timing-summary.ts";

const thresholdMilliseconds = 5000;
const thresholdPercent = 20;
const neverFails = "This report never fails the checks.";

function changedPastBothThresholds({ baselineMilliseconds, differenceMilliseconds }: StepComparison): boolean {
  const change = Math.abs(differenceMilliseconds);
  return change >= thresholdMilliseconds && change * 100 >= baselineMilliseconds * thresholdPercent;
}

function seconds(milliseconds: number): string {
  return `${milliseconds / 1000} s`;
}

function sizeOfChange({ baselineMilliseconds, differenceMilliseconds }: StepComparison): string {
  const direction = differenceMilliseconds > 0 ? "slower" : "faster";
  const size = `${seconds(Math.abs(differenceMilliseconds))} ${direction}`;
  if (baselineMilliseconds === 0) {
    return size;
  }
  const percent = Math.round((Math.abs(differenceMilliseconds) / baselineMilliseconds) * 100);
  return `${size} (${percent}%)`;
}

function rowOf(step: StepComparison): string {
  return `| ${step.name} | ${step.job} | ${seconds(step.baselineMilliseconds)} | ${seconds(step.changeMilliseconds)} | ${sizeOfChange(step)} |`;
}

function listOfChanges(steps: StepComparison[]): string[] {
  const changed = steps.filter(changedPastBothThresholds);
  if (changed.length === 0) {
    return [`No step changed by both ${thresholdPercent}% and ${thresholdMilliseconds / 1000} seconds.`];
  }
  return ["| Step | Job | Baseline | This change | Change |", "| --- | --- | --- | --- | --- |", ...changed.map(rowOf)];
}

function listOfStepsOnlyOneRan({ onlyInBaseline, onlyInChange }: TimingComparison): string[] {
  if (onlyInBaseline.length + onlyInChange.length === 0) {
    return [];
  }
  const itemOf = (where: string) => (step: SummarisedStep) =>
    `- ${step.name} (${step.job}), ${seconds(step.durationMilliseconds)}, only in ${where}`;
  return [
    "",
    "Run by only one of the two, so not compared:",
    "",
    ...onlyInBaseline.map(itemOf("the baseline")),
    ...onlyInChange.map(itemOf("this change")),
  ];
}

export function formatPerformanceChangeReport(comparison: TimingComparison | "no baseline"): string {
  const heading = ["## Performance-change report", ""];
  if (comparison === "no baseline") {
    return [
      ...heading,
      `No baseline yet: \`main\` has no successful \`checks\` run to compare step times with. ${neverFails}`,
    ].join("\n");
  }
  return [
    ...heading,
    `Step times compared with the baseline, the newest successful \`checks\` run on \`main\`, at \`${shortCommit(comparison.baselineCommit)}\`. ${neverFails}`,
    "",
    ...listOfChanges(comparison.steps),
    ...listOfStepsOnlyOneRan(comparison),
  ].join("\n");
}
