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
  test("gives each step's time in both records and the difference", () => {
    const baseline = ciRecord(mainCommit, [step("Run bun run build", 30000)]);
    const change = ciRecord(changeCommit, [step("Run bun run build", 45000)]);

    expect(compareTimingRecords(baseline, change).steps).toEqual([
      {
        name: "Run bun run build",
        job: "fast",
        baselineMilliseconds: 30000,
        changeMilliseconds: 45000,
        differenceMilliseconds: 15000,
      },
    ]);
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
});
