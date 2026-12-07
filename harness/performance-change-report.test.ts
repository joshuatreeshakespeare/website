import { describe, expect, test } from "bun:test";
import { formatPerformanceChangeReport } from "./performance-change-report.ts";
import type { StepComparison, TimingComparison } from "./timing-comparison.ts";

function comparison(steps: StepComparison[], others: Partial<TimingComparison> = {}): TimingComparison {
  return {
    baselineCommit: "656fc5d0c967d3d3197dbb953c58c30638103f4a",
    changeCommit: "f6916ba10e0ec66f752861f0f75aab5e5de8e760",
    steps,
    onlyInBaseline: [],
    onlyInChange: [],
    ...others,
  };
}

function build(baselineMilliseconds: number, changeMilliseconds: number): StepComparison {
  return {
    name: "Run bun run build",
    job: "fast",
    baselineMilliseconds,
    changeMilliseconds,
    differenceMilliseconds: changeMilliseconds - baselineMilliseconds,
  };
}

describe("formatPerformanceChangeReport", () => {
  test("names a step slowed past both thresholds", () => {
    expect(formatPerformanceChangeReport(comparison([build(30000, 45000)]))).toContain(
      "| Run bun run build | fast | 30 s | 45 s | 15 s slower (50%) |",
    );
  });

  test("names a step made faster past both thresholds", () => {
    expect(formatPerformanceChangeReport(comparison([build(45000, 30000)]))).toContain(
      "| Run bun run build | fast | 45 s | 30 s | 15 s faster (33%) |",
    );
  });

  test("names a step changed by exactly 20% and 5 seconds", () => {
    expect(formatPerformanceChangeReport(comparison([build(25000, 30000)]))).toContain("| Run bun run build |");
  });

  test("leaves out a step changed by 20% but under 5 seconds", () => {
    expect(formatPerformanceChangeReport(comparison([build(10000, 14999)]))).not.toContain("| Run bun run build |");
  });

  test("leaves out a step changed by 5 seconds but under 20%", () => {
    expect(formatPerformanceChangeReport(comparison([build(25001, 30001)]))).not.toContain("| Run bun run build |");
  });

  test("leaves out a step made faster by 5 seconds but under 20%", () => {
    expect(formatPerformanceChangeReport(comparison([build(30001, 25001)]))).not.toContain("| Run bun run build |");
  });
});
