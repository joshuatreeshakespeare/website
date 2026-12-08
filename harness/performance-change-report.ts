import type { ChangeKind } from "./classify-change.ts";
import { shortCommit } from "./short-commit.ts";
import type { StepComparison, TimingComparison } from "./timing-comparison.ts";
import type { SummarisedStep } from "./timing-record.ts";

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

function cell(text: string): string {
  return text.replaceAll("|", "\\|");
}

function rowOf(step: StepComparison): string {
  return `| ${cell(step.name)} | ${cell(step.job)} | ${seconds(step.baselineMilliseconds)} | ${seconds(step.changeMilliseconds)} | ${sizeOfChange(step)} |`;
}

function listOfChanges(steps: StepComparison[]): string[] {
  const changed = steps.filter(changedPastBothThresholds);
  if (changed.length === 0) {
    return [`No step changed by both ${thresholdPercent}% and ${thresholdMilliseconds / 1000} seconds.`];
  }
  return ["| Step | Job | Baseline | This change | Change |", "| --- | --- | --- | --- | --- |", ...changed.map(rowOf)];
}

function listOfStepsOnlyOneRan(comparison: TimingComparison): string[] {
  const { onlyInBaseline, onlyInChange } = comparison;
  if (onlyInBaseline.length + onlyInChange.length === 0) {
    return [];
  }
  const jobsBothRan = new Set(comparison.steps.map((step) => step.job));
  return [
    "",
    "Run by only one of the two, so not compared:",
    "",
    ...itemsOnlyInOne(
      onlyInBaseline,
      new Set([...jobsBothRan, ...onlyInChange.map((step) => step.job)]),
      "the baseline",
    ),
    ...itemsOnlyInOne(
      onlyInChange,
      new Set([...jobsBothRan, ...onlyInBaseline.map((step) => step.job)]),
      "this change",
    ),
  ];
}

function itemsOnlyInOne(steps: SummarisedStep[], jobsTheOtherRan: Set<string>, where: string): string[] {
  const jobsOnlyInOne = [...new Set(steps.map((step) => step.job))].filter((job) => !jobsTheOtherRan.has(job));
  const jobItems = jobsOnlyInOne.map((job) =>
    jobItem(
      job,
      steps.filter((step) => step.job === job),
      where,
    ),
  );
  const stepItems = steps
    .filter((step) => jobsTheOtherRan.has(step.job))
    .map((step) => `- ${step.name} (${step.job}), ${seconds(step.durationMilliseconds)}, only in ${where}`);
  return [...jobItems, ...stepItems];
}

function jobItem(job: string, steps: SummarisedStep[], where: string): string {
  const count = steps.length === 1 ? "1 step" : `${steps.length} steps`;
  const total = steps.reduce((sum, step) => sum + step.durationMilliseconds, 0);
  return `- ${job}: ${count}, ${seconds(total)}, only in ${where}`;
}

function contentChangeNote(classification: ChangeKind | undefined): string[] {
  if (classification !== "Content change") {
    return [];
  }
  return [
    "This is a Content change, and the Baseline is a Developer change: its Content site tests and the Developer checks it skips are listed apart, not compared.",
    "",
  ];
}

export function formatPerformanceChangeReport(
  comparison: TimingComparison | undefined,
  classification?: ChangeKind,
): string {
  const heading = ["## Performance-change report", ""];
  if (comparison === undefined) {
    return [
      ...heading,
      `No Baseline yet: \`main\` has no Baseline file to compare step times with. ${neverFails}`,
    ].join("\n");
  }
  return [
    ...heading,
    `Step times compared with the Baseline on \`main\`, from \`${shortCommit(comparison.baselineCommit)}\`. ${neverFails}`,
    "",
    ...contentChangeNote(classification),
    ...listOfChanges(comparison.steps),
    ...listOfStepsOnlyOneRan(comparison),
  ].join("\n");
}
