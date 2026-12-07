import { describe, expect, test } from "bun:test";
import type { StepOutcome, TimingRecord, TimingStep } from "./timing-record.ts";
import { timingSummary } from "./timing-summary.ts";

function preCommitRecord(steps: TimingStep[]): TimingRecord {
  return {
    ranIn: "pre-commit",
    commit: "358d3ea0c967d3d3197dbb953c58c30638103f4a",
    branch: "check-timings",
    classification: "Developer change",
    outcome: steps.some((each) => each.outcome === "failure") ? "failure" : "success",
    steps,
  };
}

function step(name: string, durationMilliseconds: number, outcome: StepOutcome = "success"): TimingStep {
  return { name, job: "check:fast", startedAt: "2026-12-07T05:43:05.711Z", durationMilliseconds, outcome };
}

describe("timingSummary", () => {
  test("carries the run's identity", () => {
    const record = preCommitRecord([step("lint", 1200, "failure")]);

    expect(timingSummary(record)).toMatchObject({
      ranIn: "pre-commit",
      commit: "358d3ea0c967d3d3197dbb953c58c30638103f4a",
      branch: "check-timings",
      classification: "Developer change",
      outcome: "failure",
    });
  });

  test("leaves the classification out for an unclassified run", () => {
    const record: TimingRecord = {
      ranIn: "ci",
      commit: "5c12dc10e0ec66f752861f0f75aab5e5de8e760a",
      branch: "check-timings",
      outcome: "success",
      steps: [step("lint", 1200)],
    };

    expect(timingSummary(record)).not.toHaveProperty("classification");
  });

  test("totals the durations of every step", () => {
    const record = preCommitRecord([step("lint", 1200), step("typecheck", 2300), step("test:unit", 500)]);

    expect(timingSummary(record).totalStepMilliseconds).toBe(4000);
  });

  test("lists the five slowest steps, slowest first", () => {
    const record = preCommitRecord([
      step("check:bun", 100),
      step("format:check", 900),
      step("lint", 1200),
      step("lint:css", 300),
      step("typecheck", 2300),
      step("test:unit", 500),
    ]);

    expect(timingSummary(record).slowestSteps).toEqual([
      { name: "typecheck", job: "check:fast", durationMilliseconds: 2300 },
      { name: "lint", job: "check:fast", durationMilliseconds: 1200 },
      { name: "format:check", job: "check:fast", durationMilliseconds: 900 },
      { name: "test:unit", job: "check:fast", durationMilliseconds: 500 },
      { name: "lint:css", job: "check:fast", durationMilliseconds: 300 },
    ]);
  });

  test("lists the failed step of a failing run", () => {
    const record = preCommitRecord([step("format:check", 900), step("lint", 1200, "failure")]);

    expect(timingSummary(record).failedSteps).toEqual([
      { name: "lint", job: "check:fast", durationMilliseconds: 1200 },
    ]);
  });

  test("lists no failed step for a passing run", () => {
    const record = preCommitRecord([step("format:check", 900), step("lint", 1200)]);

    expect(timingSummary(record).failedSteps).toEqual([]);
  });

  test("summarises a CI record as it does a pre-commit record", () => {
    const ci: TimingRecord = {
      ...preCommitRecord([step("lint", 1000), step("typecheck", 2000, "failure")]),
      ranIn: "ci",
    };

    const summary = timingSummary(ci);

    expect(summary).toEqual({
      ranIn: "ci",
      commit: "358d3ea0c967d3d3197dbb953c58c30638103f4a",
      branch: "check-timings",
      classification: "Developer change",
      outcome: "failure",
      totalStepMilliseconds: 3000,
      slowestSteps: [
        { name: "typecheck", job: "check:fast", durationMilliseconds: 2000 },
        { name: "lint", job: "check:fast", durationMilliseconds: 1000 },
      ],
      failedSteps: [{ name: "typecheck", job: "check:fast", durationMilliseconds: 2000 }],
    });
  });
});
