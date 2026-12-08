import { describe, expect, test } from "bun:test";
import { compareTimingRecords } from "./timing-comparison.ts";
import type { StepOutcome, TimingRecord, TimingStep } from "./timing-record.ts";

function ciRecord(commit: string, steps: TimingStep[]): TimingRecord {
  return { ranIn: "ci", commit, branch: "check-timings", outcome: "success", steps };
}

function step(name: string, durationMilliseconds: number, job = "fast", outcome: StepOutcome = "success"): TimingStep {
  return { name, job, startedAt: "2026-12-07T05:43:05Z", durationMilliseconds, outcome };
}

const mainCommit = "656fc5d0c967d3d3197dbb953c58c30638103f4a";
const changeCommit = "f6916ba10e0ec66f752861f0f75aab5e5de8e760";

describe("compareTimingRecords", () => {
  test("carries the commits of the baseline and the change", () => {
    const comparison = compareTimingRecords(ciRecord(mainCommit, []), ciRecord(changeCommit, []));

    expect(comparison).toMatchObject({ baselineCommit: mainCommit, changeCommit });
  });

  test("gives each step's time in both records", () => {
    const baseline = ciRecord(mainCommit, [step("Run bun run build", 30000)]);
    const change = ciRecord(changeCommit, [step("Run bun run build", 45000)]);

    const comparison = compareTimingRecords(baseline, change);

    expect(comparison.steps).toEqual([
      expect.objectContaining({
        name: "Run bun run build",
        job: "fast",
        baselineMilliseconds: 30000,
        changeMilliseconds: 45000,
      }),
    ]);
  });

  test("gives each step's difference, positive when the change is slower", () => {
    const baseline = ciRecord(mainCommit, [step("Run bun run build", 30000)]);
    const change = ciRecord(changeCommit, [step("Run bun run build", 45000)]);

    const comparison = compareTimingRecords(baseline, change);

    expect(comparison.steps[0]?.differenceMilliseconds).toBe(15000);
  });

  test("matches steps that share a job and name in the order they ran", () => {
    const cache = "Run actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9";
    const baseline = ciRecord(mainCommit, [step(cache, 1000, "site-tests (1)"), step(cache, 9000, "site-tests (1)")]);
    const change = ciRecord(changeCommit, [step(cache, 2000, "site-tests (1)"), step(cache, 8000, "site-tests (1)")]);

    const differences = compareTimingRecords(baseline, change).steps.map((each) => each.differenceMilliseconds);

    expect(differences).toEqual([1000, -1000]);
  });

  test("lists a step only the change ran apart from the compared steps", () => {
    const baseline = ciRecord(mainCommit, []);
    const change = ciRecord(changeCommit, [step("Run bun run lint", 2000)]);

    expect(compareTimingRecords(baseline, change)).toMatchObject({
      steps: [],
      onlyInChange: [{ name: "Run bun run lint", job: "fast", durationMilliseconds: 2000 }],
    });
  });

  test("lists a step the change skipped as one only the baseline ran", () => {
    const baseline = ciRecord(mainCommit, [step("Run bun run lint", 2000)]);
    const change = ciRecord(changeCommit, [step("Run bun run lint", 0, "fast", "skipped")]);

    expect(compareTimingRecords(baseline, change)).toMatchObject({
      steps: [],
      onlyInBaseline: [{ name: "Run bun run lint", job: "fast", durationMilliseconds: 2000 }],
      onlyInChange: [],
    });
  });

  test("lists a step only the baseline ran apart from the compared steps", () => {
    const baseline = ciRecord(mainCommit, [step("Run bun run lint", 2000)]);
    const change = ciRecord(changeCommit, []);

    expect(compareTimingRecords(baseline, change)).toMatchObject({
      steps: [],
      onlyInBaseline: [{ name: "Run bun run lint", job: "fast", durationMilliseconds: 2000 }],
    });
  });

  test("compares an action's step across a bump of its pin, named as the change ran it", () => {
    const baseline = ciRecord(mainCommit, [
      step("Post Run actions/checkout@3d3c42e5ee3e4a0c1b2ec9e1f3a1b0a7c1d2e3f4", 1000),
    ]);
    const change = ciRecord(changeCommit, [
      step("Post Run actions/checkout@9b1a7c0d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b", 3000),
    ]);

    const comparison = compareTimingRecords(baseline, change);

    expect(comparison.steps).toEqual([
      expect.objectContaining({
        name: "Post Run actions/checkout@9b1a7c0d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b",
        differenceMilliseconds: 2000,
      }),
    ]);
  });
});
