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
});
