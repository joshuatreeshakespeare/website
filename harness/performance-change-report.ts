import type { StepComparison, TimingComparison } from "./timing-comparison.ts";

const thresholdMilliseconds = 5000;
const thresholdPercent = 20;

function changedPastBothThresholds({ baselineMilliseconds, differenceMilliseconds }: StepComparison): boolean {
  const change = Math.abs(differenceMilliseconds);
  return change >= thresholdMilliseconds && change * 100 >= baselineMilliseconds * thresholdPercent;
}

function seconds(milliseconds: number): string {
  return `${milliseconds / 1000} s`;
}

function sizeOfChange({ baselineMilliseconds, differenceMilliseconds }: StepComparison): string {
  const direction = differenceMilliseconds > 0 ? "slower" : "faster";
  const percent = Math.round((Math.abs(differenceMilliseconds) / baselineMilliseconds) * 100);
  return `${seconds(Math.abs(differenceMilliseconds))} ${direction} (${percent}%)`;
}

function rowOf(step: StepComparison): string {
  return `| ${step.name} | ${step.job} | ${seconds(step.baselineMilliseconds)} | ${seconds(step.changeMilliseconds)} | ${sizeOfChange(step)} |`;
}

export function formatPerformanceChangeReport(comparison: TimingComparison): string {
  return comparison.steps.filter(changedPastBothThresholds).map(rowOf).join("\n");
}
