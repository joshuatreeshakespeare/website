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

const lint = { name: "Run bun run lint", job: "fast", durationMilliseconds: 2000 };
const buildRunByBoth = buildStepTimes(30000, 31000);

function siteTestsStep(name: string, durationMilliseconds: number) {
  return { name, job: "site-tests (1)", durationMilliseconds };
}

describe("formatPerformanceChangeReport", () => {
  test("opens with the report's heading", () => {
    const noSteps = comparison([]);
    const report = formatPerformanceChangeReport(noSteps);
    expect(report).toStartWith("## Performance-change report\n");
  });

  test("names the baseline's commit", () => {
    const noSteps = comparison([]);
    const report = formatPerformanceChangeReport(noSteps);
    expect(report).toContain("Step times compared with the Baseline on `main`, from `656fc5d`.");
  });

  test("says plainly when main has no Baseline file", () => {
    const noBaseline = undefined;

    const report = formatPerformanceChangeReport(noBaseline);

    expect(report).toBe(
      "## Performance-change report\n\nNo Baseline yet: `main` has no Baseline file to compare step times with. This report never fails the checks.",
    );
  });

  test("says it never fails the checks", () => {
    const noSteps = comparison([]);
    const report = formatPerformanceChangeReport(noSteps);
    expect(report).toContain("This report never fails the checks.");
  });

  test("says a Content change's site tests and skipped checks can't be compared with the Baseline", () => {
    const noSteps = comparison([]);

    const report = formatPerformanceChangeReport(noSteps, "Content change");

    expect(report).toContain(
      "This is a Content change, and the Baseline is a Developer change: its Content site tests and the Developer checks it skips are listed apart, not compared.",
    );
  });

  test("leaves out the Content change note for a Developer change", () => {
    const noSteps = comparison([]);
    const report = formatPerformanceChangeReport(noSteps, "Developer change");
    expect(report).not.toContain("This is a Content change");
  });

  test("says so when no step changed past both thresholds", () => {
    const smallChange = comparison([buildStepTimes(30000, 31000)]);
    const report = formatPerformanceChangeReport(smallChange);
    expect(report).toContain("No step changed by both 20% and 5 seconds.");
  });

  test("heads the table of changed steps", () => {
    const slowerBuild = comparison([buildStepTimes(30000, 45000)]);

    const report = formatPerformanceChangeReport(slowerBuild);

    expect(report).toContain(
      "| Step | Job | Baseline | This change | Change |\n| --- | --- | --- | --- | --- |\n| Run bun run build |",
    );
  });

  test("names a step slowed past both thresholds", () => {
    const slowerBuild = comparison([buildStepTimes(30000, 45000)]);
    const report = formatPerformanceChangeReport(slowerBuild);
    expect(report).toContain("| Run bun run build | fast | 30 s | 45 s | 15 s slower (50%) |");
  });

  test("lists a step only the baseline ran apart from the changes", () => {
    const lintOnlyInBaseline = comparison([buildRunByBoth], { onlyInBaseline: [lint] });

    const report = formatPerformanceChangeReport(lintOnlyInBaseline);

    expect(report).toContain(
      "No step changed by both 20% and 5 seconds.\n\nRun by only one of the two, so not compared:\n\n- Run bun run lint (fast), 2 s, only in the baseline",
    );
  });

  test("lists a step only the change ran apart from the changes", () => {
    const lintOnlyInChange = comparison([buildRunByBoth], { onlyInChange: [lint] });
    const report = formatPerformanceChangeReport(lintOnlyInChange);
    expect(report).toContain("- Run bun run lint (fast), 2 s, only in this change");
  });

  test("leaves out the list of steps only one ran when both ran the same steps", () => {
    const noSteps = comparison([]);
    const report = formatPerformanceChangeReport(noSteps);
    expect(report).not.toContain("Run by only one of the two");
  });

  test("escapes a pipe in a changed step's name so its row keeps its columns", () => {
    const pipedStep = comparison([{ ...buildStepTimes(30000, 45000), name: "Run bun run build | tee build.log" }]);
    const report = formatPerformanceChangeReport(pipedStep);
    expect(report).toContain("| Run bun run build \\| tee build.log | fast | 30 s |");
  });

  test("names a step that took no time in the baseline without a percentage", () => {
    const buildFromNothing = comparison([buildStepTimes(0, 6000)]);
    const report = formatPerformanceChangeReport(buildFromNothing);
    expect(report).toContain("| 0 s | 6 s | 6 s slower |");
  });

  test("names a step made faster past both thresholds", () => {
    const fasterBuild = comparison([buildStepTimes(45000, 30000)]);
    const report = formatPerformanceChangeReport(fasterBuild);
    expect(report).toContain("| Run bun run build | fast | 45 s | 30 s | 15 s faster (33%) |");
  });

  test("names a step changed by exactly 20% and 5 seconds", () => {
    const changedAtBothThresholds = comparison([buildStepTimes(25000, 30000)]);
    const report = formatPerformanceChangeReport(changedAtBothThresholds);
    expect(report).toContain("| Run bun run build |");
  });

  test("leaves out a step changed by 20% but under 5 seconds", () => {
    const underFiveSeconds = comparison([buildStepTimes(10000, 14999)]);
    const report = formatPerformanceChangeReport(underFiveSeconds);
    expect(report).not.toContain("| Run bun run build |");
  });

  test("leaves out a step changed by 5 seconds but under 20%", () => {
    const underTwentyPercent = comparison([buildStepTimes(25001, 30001)]);
    const report = formatPerformanceChangeReport(underTwentyPercent);
    expect(report).not.toContain("| Run bun run build |");
  });

  test("leaves out a step made faster by 5 seconds but under 20%", () => {
    const fasterUnderTwentyPercent = comparison([buildStepTimes(30001, 25001)]);
    const report = formatPerformanceChangeReport(fasterUnderTwentyPercent);
    expect(report).not.toContain("| Run bun run build |");
  });

  test("sums up in one line a job only the baseline ran", () => {
    const siteTestsOnlyInBaseline = comparison([], {
      onlyInBaseline: [siteTestsStep("Run bun run test:site", 40000), siteTestsStep("Run bun run build", 2500)],
    });

    const report = formatPerformanceChangeReport(siteTestsOnlyInBaseline);

    expect(report).toEndWith("\n\n- site-tests (1): 2 steps, 42.5 s, only in the baseline");
  });

  test("sums up in one line a job only the change ran", () => {
    const siteTestsOnlyInChange = comparison([], { onlyInChange: [siteTestsStep("Run bun run test:site", 40000)] });
    const report = formatPerformanceChangeReport(siteTestsOnlyInChange);
    expect(report).toEndWith("\n\n- site-tests (1): 1 step, 40 s, only in this change");
  });
});
