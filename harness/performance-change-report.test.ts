import { describe, expect, test } from "bun:test";
import { formatPerformanceChangeReport } from "./performance-change-report.ts";
import type { StepComparison, TimingComparison } from "./timing-comparison.ts";

function comparison(steps: StepComparison[], stepsOnlyOneRan: Partial<TimingComparison> = {}): TimingComparison {
  return {
    baselineCommit: "656fc5d0c967d3d3197dbb953c58c30638103f4a",
    changeCommit: "f6916ba10e0ec66f752861f0f75aab5e5de8e760",
    steps,
    onlyInBaseline: [],
    onlyInChange: [],
    ...stepsOnlyOneRan,
  };
}

function buildStepTimes(baselineMilliseconds: number, changeMilliseconds: number): StepComparison {
  return {
    name: "Run bun run build",
    job: "fast",
    baselineMilliseconds,
    changeMilliseconds,
    differenceMilliseconds: changeMilliseconds - baselineMilliseconds,
  };
}

describe("formatPerformanceChangeReport", () => {
  test("opens with the report's heading", () => {
    expect(formatPerformanceChangeReport(comparison([]))).toStartWith("## Performance-change report\n");
  });

  test("names the baseline's commit", () => {
    expect(formatPerformanceChangeReport(comparison([]))).toContain(
      "Step times compared with the Baseline on `main`, from `656fc5d`.",
    );
  });

  test("says plainly when main has no Baseline file", () => {
    expect(formatPerformanceChangeReport("no baseline")).toBe(
      "## Performance-change report\n\nNo Baseline yet: `main` has no Baseline file to compare step times with. This report never fails the checks.",
    );
  });

  test("says it never fails the checks", () => {
    expect(formatPerformanceChangeReport(comparison([]))).toContain("This report never fails the checks.");
  });

  test("says so when no step changed past both thresholds", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(30000, 31000)]))).toContain(
      "No step changed by both 20% and 5 seconds.",
    );
  });

  test("heads the table of changed steps", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(30000, 45000)]))).toContain(
      "| Step | Job | Baseline | This change | Change |\n| --- | --- | --- | --- | --- |\n| Run bun run build |",
    );
  });

  test("names a step slowed past both thresholds", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(30000, 45000)]))).toContain(
      "| Run bun run build | fast | 30 s | 45 s | 15 s slower (50%) |",
    );
  });

  test("lists a step only the baseline ran apart from the changes", () => {
    const lint = { name: "Run bun run lint", job: "fast", durationMilliseconds: 2000 };

    expect(formatPerformanceChangeReport(comparison([], { onlyInBaseline: [lint] }))).toContain(
      "No step changed by both 20% and 5 seconds.\n\nRun by only one of the two, so not compared:\n\n- Run bun run lint (fast), 2 s, only in the baseline",
    );
  });

  test("lists a step only the change ran apart from the changes", () => {
    const lint = { name: "Run bun run lint", job: "fast", durationMilliseconds: 2000 };

    expect(formatPerformanceChangeReport(comparison([], { onlyInChange: [lint] }))).toContain(
      "- Run bun run lint (fast), 2 s, only in this change",
    );
  });

  test("leaves out the list of steps only one ran when both ran the same steps", () => {
    expect(formatPerformanceChangeReport(comparison([]))).not.toContain("Run by only one of the two");
  });

  test("names a step that took no time in the baseline without a percentage", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(0, 6000)]))).toContain(
      "| 0 s | 6 s | 6 s slower |",
    );
  });

  test("names a step made faster past both thresholds", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(45000, 30000)]))).toContain(
      "| Run bun run build | fast | 45 s | 30 s | 15 s faster (33%) |",
    );
  });

  test("names a step changed by exactly 20% and 5 seconds", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(25000, 30000)]))).toContain(
      "| Run bun run build |",
    );
  });

  test("leaves out a step changed by 20% but under 5 seconds", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(10000, 14999)]))).not.toContain(
      "| Run bun run build |",
    );
  });

  test("leaves out a step changed by 5 seconds but under 20%", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(25001, 30001)]))).not.toContain(
      "| Run bun run build |",
    );
  });

  test("leaves out a step made faster by 5 seconds but under 20%", () => {
    expect(formatPerformanceChangeReport(comparison([buildStepTimes(30001, 25001)]))).not.toContain(
      "| Run bun run build |",
    );
  });
});
